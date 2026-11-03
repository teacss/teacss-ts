import { normalizeFuzzyText } from "./parse";

// The scoring of nucleo-matcher 0.3.1 in its default configuration, which teacss-rs ranks fuzzy
// suggestions with.
const scoreMatch = 16;
const penaltyGapStart = 3;
const penaltyGapExtension = 1;
const bonusBoundary = scoreMatch / 2;
const bonusBoundaryWhite = bonusBoundary + 2;
const bonusBoundaryDelimiter = bonusBoundary + 1;
const bonusCamel123 = bonusBoundary - penaltyGapStart;
const bonusNonWord = bonusBoundary;
const bonusConsecutive = penaltyGapStart + penaltyGapExtension;
const bonusFirstCharMultiplier = 2;
const maxMatrixCells = 100 * 1024;
const maxMatrixNeedleLength = 2048;
const maxMatrixHaystackLength = 65_535;
const maxMatrixBytes = 2048 * 4 + 2048 + 2048 * 2 + 2048 * 8 + maxMatrixCells;

const whitespaceClass = 0;
const nonWordClass = 1;
const delimiterClass = 2;
const lowerClass = 3;
const upperClass = 4;
const letterClass = 5;
const numberClass = 6;

interface FuzzyNeedle {
  ascii: boolean;
  characters: number[];
  ignoreCase: boolean;
  normalize: boolean;
}

interface RankedSuggestion {
  score: number;
  text: string;
}

export interface FuzzyRanking {
  capacity: number;
  maxScore: number;
  needle: FuzzyNeedle;
  heap: RankedSuggestion[];
  texts: Set<string>;
}

let haystackCharacters = new Int32Array(256);
let haystackClasses = new Uint8Array(256);
let haystackLength = 0;
let bonuses = new Uint8Array(256);
let rowOffsets = new Int32Array(64);
let currentScores = new Int32Array(256);
let currentConsecutive = new Uint8Array(256);
let nextScores = new Int32Array(256);
let nextConsecutive = new Uint8Array(256);

export function createFuzzyRanking(input: string, capacity: number): FuzzyRanking {
  const needle = createFuzzyNeedle(input);
  const length = needle.characters.length;
  return { capacity, maxScore: length ? scoreMatch * length + bonusBoundaryWhite * (bonusFirstCharMultiplier + length - 1) : 0, needle, heap: [], texts: new Set() };
}

export function rankFuzzySuggestion(ranking: FuzzyRanking, text: string, accept?: (text: string) => boolean) {
  if (ranking.texts.has(text)) return;
  const score = scoreFuzzyMatch(ranking.needle, text);
  if (score === undefined) return;
  const { heap } = ranking;
  const full = heap.length === ranking.capacity;
  if (full && compareRankedSuggestions(score, text, heap[0].score, heap[0].text) >= 0) return;
  if (accept && !accept(text)) return;
  if (full) {
    ranking.texts.delete(heap[0].text);
    heap[0] = { score, text };
    siftRankedSuggestionDown(heap, 0);
  } else {
    heap.push({ score, text });
    siftRankedSuggestionUp(heap, heap.length - 1);
  }
  ranking.texts.add(text);
}

export function rankFuzzyExpansions(ranking: FuzzyRanking, choices: readonly (readonly string[])[], prefix: string, suffix: string, accept: (text: string) => boolean) {
  const { needle } = ranking;
  const needleLength = needle.characters.length;
  // The fewest needle characters an expansion must match for the suffix to complete the rest; a
  // suffix completes from every larger count too, so a binary search finds it.
  let low = 0;
  let high = needleLength;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (advanceSubsequence(needle, middle, suffix) === needleLength) high = middle;
    else low = middle + 1;
  }
  const suffixCompletes = low;
  const indices = choices.map(() => 0);
  const matched = [advanceSubsequence(needle, 0, prefix)];
  const lengths = [prefix.length];
  let changed = 0;

  while (true) {
    for (let part = changed; part < choices.length; part++) {
      const value = choices[part][indices[part]];
      matched[part + 1] = advanceSubsequence(needle, matched[part], value);
      lengths[part + 1] = lengths[part] + value.length;
    }
    if (matched[choices.length] >= suffixCompletes && couldOutrank(ranking, lengths[choices.length] + suffix.length)) {
      let text = prefix;
      for (let part = 0; part < choices.length; part++) text += choices[part][indices[part]];
      rankFuzzySuggestion(ranking, text + suffix, accept);
    }

    changed = choices.length - 1;
    while (changed >= 0 && ++indices[changed] === choices[changed].length) indices[changed--] = 0;
    if (changed < 0) return;
  }
}

export function finishFuzzyRanking(ranking: FuzzyRanking, maxCharacters: number) {
  const selected: string[] = [];
  let characters = 0;
  for (const { text } of ranking.heap.sort((first, second) => compareRankedSuggestions(first.score, first.text, second.score, second.text))) {
    if (characters + text.length > maxCharacters) continue;
    selected.push(text);
    characters += text.length;
  }
  return selected;
}

export function scoreFuzzyMatch(needle: FuzzyNeedle, haystack: string) {
  const ascii = loadHaystack(needle, haystack);
  const needleLength = needle.characters.length;
  if (needleLength > haystackLength) return;
  if (!needleLength) return 0;
  if (needleLength === haystackLength) return scoreExactMatch(needle, 0, haystackLength);
  if (ascii) {
    if (!needle.ascii) return;
    if (needleLength === 1) return scoreAsciiCharacter(needle.characters[0]);
    const start = findCharacter(needle.characters[0], 0, haystackLength - needleLength + 1);
    if (start < 0) return;
    let greedyEnd = start + 1;
    for (let index = 1; index < needleLength; index++) {
      const found = findCharacter(needle.characters[index], greedyEnd, haystackLength);
      if (found < 0) return;
      greedyEnd = found + 1;
    }
    const end = Math.max(greedyEnd, findLastCharacter(needle.characters[needleLength - 1], greedyEnd) + 1);
    if (needleLength === end - start) return calculateScore(needle, start, greedyEnd);
    return scoreOptimalMatch(needle, start, greedyEnd, end, true);
  }
  const start = findCharacter(needle.characters[0], 0, haystackLength - needleLength + 1);
  if (start < 0) return;
  if (needleLength === 1) return scoreUnicodeCharacter(needle.characters[0], start);
  const last = findLastCharacter(needle.characters[needleLength - 1], start + 1);
  if (last < 0 || last + 1 - start < needleLength) return;
  if (needleLength === last + 1 - start) return scoreExactMatch(needle, start, last + 1);
  return scoreOptimalMatch(needle, start, start + 1, last + 1, false);
}

function createFuzzyNeedle(input: string): FuzzyNeedle {
  const characters = Array.from(input, (character) => character.codePointAt(0)!);
  if (characters.every((character) => character <= 127)) return { ascii: true, characters, ignoreCase: !/[A-Z]/.test(input), normalize: true };
  return {
    ascii: false,
    characters,
    ignoreCase: characters.every((character) => !isUpperCase(character)),
    normalize: characters.every((character) => normalizeCharacter(character) === character),
  };
}

function compareRankedSuggestions(firstScore: number, firstText: string, secondScore: number, secondText: string) {
  return secondScore - firstScore || firstText.length - secondText.length || (firstText < secondText ? -1 : firstText > secondText ? 1 : 0);
}

function couldOutrank(ranking: FuzzyRanking, length: number) {
  if (ranking.heap.length < ranking.capacity) return true;
  const last = ranking.heap[0];
  return ranking.maxScore > last.score || (ranking.maxScore === last.score && length <= last.text.length);
}

function siftRankedSuggestionUp(heap: RankedSuggestion[], start: number) {
  let index = start;
  while (index > 0) {
    const parent = (index - 1) >>> 1;
    if (compareRankedSuggestions(heap[parent].score, heap[parent].text, heap[index].score, heap[index].text) >= 0) return;
    [heap[parent], heap[index]] = [heap[index], heap[parent]];
    index = parent;
  }
}

function siftRankedSuggestionDown(heap: RankedSuggestion[], start: number) {
  let index = start;
  while (true) {
    const left = index * 2 + 1;
    if (left >= heap.length) return;
    const right = left + 1;
    const worse = right < heap.length && compareRankedSuggestions(heap[right].score, heap[right].text, heap[left].score, heap[left].text) > 0 ? right : left;
    if (compareRankedSuggestions(heap[index].score, heap[index].text, heap[worse].score, heap[worse].text) >= 0) return;
    [heap[index], heap[worse]] = [heap[worse], heap[index]];
    index = worse;
  }
}

function advanceSubsequence(needle: FuzzyNeedle, matched: number, value: string) {
  const { characters } = needle;
  for (let index = 0; index < value.length && matched < characters.length; index++) {
    let code = value.charCodeAt(index);
    if (code > 127) {
      code = value.codePointAt(index)!;
      if (code > 0xffff) index++;
      code = foldUnicodeCharacter(needle, code, unicodeCharacterClass(String.fromCodePoint(code)));
    } else if (needle.ignoreCase && code >= 65 && code <= 90) code += 32;
    if (code === characters[matched]) matched++;
  }
  return matched;
}

function loadHaystack(needle: FuzzyNeedle, haystack: string) {
  if (haystack.length > haystackCharacters.length) {
    const size = Math.max(haystack.length, haystackCharacters.length * 2);
    haystackCharacters = new Int32Array(size);
    haystackClasses = new Uint8Array(size);
  }
  for (let index = 0; index < haystack.length; index++) {
    let code = haystack.charCodeAt(index);
    if (code > 127) return loadUnicodeHaystack(needle, haystack);
    const characterClass = asciiCharacterClass(code);
    if (needle.ignoreCase && characterClass === upperClass) code += 32;
    haystackCharacters[index] = code;
    haystackClasses[index] = characterClass;
  }
  haystackLength = haystack.length;
  return true;
}

function loadUnicodeHaystack(needle: FuzzyNeedle, haystack: string) {
  let length = 0;
  for (const character of haystack) {
    const code = character.codePointAt(0)!;
    const characterClass = code > 127 ? unicodeCharacterClass(character) : asciiCharacterClass(code);
    if (code > 127) haystackCharacters[length] = foldUnicodeCharacter(needle, code, characterClass);
    else haystackCharacters[length] = needle.ignoreCase && characterClass === upperClass ? code + 32 : code;
    haystackClasses[length] = characterClass;
    length++;
  }
  haystackLength = length;
  return false;
}

function foldUnicodeCharacter(needle: FuzzyNeedle, code: number, characterClass: number) {
  const normalized = needle.normalize ? normalizeCharacter(code) : code;
  return needle.ignoreCase && (needle.normalize || characterClass === upperClass) ? lowerCaseCharacter(normalized) : normalized;
}

function asciiCharacterClass(code: number) {
  if (code >= 97 && code <= 122) return lowerClass;
  if (code >= 65 && code <= 90) return upperClass;
  if (code >= 48 && code <= 57) return numberClass;
  if (code === 32 || (code >= 9 && code <= 13 && code !== 11)) return whitespaceClass;
  if (code === 47 || code === 44 || code === 58 || code === 59 || code === 124) return delimiterClass;
  return nonWordClass;
}

// Each lookup below depends on the code point alone, and a theme repeats a few code points across
// thousands of expansions, so each result is kept.
const unicodeClasses = new Map<number, number>();
const normalizedCharacters = new Map<number, number>();
const lowerCaseCharacters = new Map<number, number>();

function unicodeCharacterClass(character: string) {
  const code = character.codePointAt(0)!;
  let characterClass = unicodeClasses.get(code);
  if (characterClass === undefined) unicodeClasses.set(code, (characterClass = classifyUnicodeCharacter(character)));
  return characterClass;
}

function classifyUnicodeCharacter(character: string) {
  if (/\p{Lowercase}/u.test(character)) return lowerClass;
  if (isUpperCase(character.codePointAt(0)!)) return upperClass;
  if (/\p{N}/u.test(character)) return numberClass;
  if (/\p{Alphabetic}/u.test(character)) return letterClass;
  if (/\p{White_Space}/u.test(character)) return whitespaceClass;
  return nonWordClass;
}

function isUpperCase(code: number) {
  const character = String.fromCodePoint(code);
  return character.toLowerCase() !== character;
}

function normalizeCharacter(code: number) {
  let normalized = normalizedCharacters.get(code);
  if (normalized === undefined) normalizedCharacters.set(code, (normalized = normalizeFuzzyText(String.fromCodePoint(code), true).codePointAt(0) ?? code));
  return normalized;
}

function lowerCaseCharacter(code: number) {
  let lower = lowerCaseCharacters.get(code);
  if (lower === undefined) {
    const character = String.fromCodePoint(code);
    const lowered = character.toLowerCase();
    lowerCaseCharacters.set(code, (lower = lowered.length === character.length ? lowered.codePointAt(0)! : code));
  }
  return lower;
}

function findCharacter(code: number, from: number, to: number) {
  for (let index = from; index < to; index++) {
    if (haystackCharacters[index] === code) return index;
  }
  return -1;
}

function findLastCharacter(code: number, from: number) {
  for (let index = haystackLength - 1; index >= from; index--) {
    if (haystackCharacters[index] === code) return index;
  }
  return -1;
}

function bonusFor(previousClass: number, characterClass: number) {
  if (characterClass > delimiterClass) {
    if (previousClass === whitespaceClass) return bonusBoundaryWhite;
    if (previousClass === delimiterClass) return bonusBoundaryDelimiter;
    if (previousClass === nonWordClass) return bonusBoundary;
  }
  if ((previousClass === lowerClass && characterClass === upperClass) || (previousClass !== numberClass && characterClass === numberClass)) return bonusCamel123;
  if (characterClass === whitespaceClass) return bonusBoundaryWhite;
  if (characterClass === nonWordClass) return bonusNonWord;
  return 0;
}

function previousClassAt(index: number) {
  return index > 0 ? haystackClasses[index - 1] : whitespaceClass;
}

function scoreExactMatch(needle: FuzzyNeedle, start: number, end: number) {
  for (let index = start; index < end; index++) {
    if (haystackCharacters[index] !== needle.characters[index - start]) return;
  }
  return calculateScore(needle, start, end);
}

function scoreAsciiCharacter(code: number) {
  let maxScore = 0;
  for (let index = 0; index < haystackLength; index++) {
    if (haystackCharacters[index] !== code) continue;
    const bonus = bonusFor(previousClassAt(index), haystackClasses[index]);
    maxScore = Math.max(maxScore, scoreMatch + bonus * bonusFirstCharMultiplier);
    if (bonus >= bonusBoundaryWhite) break;
  }
  return maxScore || undefined;
}

function scoreUnicodeCharacter(code: number, start: number) {
  let maxScore = 0;
  // nucleo moves the previous class only on a match here, unlike its ASCII scan.
  let previousClass = previousClassAt(start);
  for (let index = start; index < haystackLength; index++) {
    if (haystackCharacters[index] !== code) continue;
    const bonus = bonusFor(previousClass, haystackClasses[index]);
    previousClass = haystackClasses[index];
    maxScore = Math.max(maxScore, scoreMatch + bonus * bonusFirstCharMultiplier);
    if (bonus >= bonusBoundaryWhite) break;
  }
  return maxScore;
}

function calculateScore(needle: FuzzyNeedle, start: number, end: number) {
  const { characters } = needle;
  const startClass = haystackClasses[start];
  let firstBonus = bonusFor(previousClassAt(start), startClass);
  let previousClass = startClass;
  let score = scoreMatch + firstBonus * bonusFirstCharMultiplier;
  let needleIndex = characters.length > 1 ? 1 : 0;
  let inGap = false;
  let consecutive = 1;
  for (let index = start + 1; index < end; index++) {
    const characterClass = haystackClasses[index];
    if (haystackCharacters[index] === characters[needleIndex]) {
      let bonus = bonusFor(previousClass, characterClass);
      if (consecutive) {
        if (bonus >= bonusBoundary && bonus > firstBonus) firstBonus = bonus;
        bonus = Math.max(bonus, firstBonus, bonusConsecutive);
      } else firstBonus = bonus;
      score += scoreMatch + bonus;
      inGap = false;
      consecutive++;
      if (needleIndex + 1 < characters.length) needleIndex++;
    } else {
      score = Math.max(0, score - (inGap ? penaltyGapExtension : penaltyGapStart));
      inGap = true;
      consecutive = 0;
    }
    previousClass = characterClass;
  }
  return score;
}

function scoreGreedyMatch(needle: FuzzyNeedle, start: number, greedyEnd: number, ascii: boolean) {
  const { characters } = needle;
  let end = greedyEnd;
  if (!ascii && characters.length > 1) {
    let needleIndex = 1;
    end = -1;
    for (let index = greedyEnd; index < haystackLength; index++) {
      if (haystackCharacters[index] !== characters[needleIndex]) continue;
      if (needleIndex === characters.length - 1) {
        end = index + 1;
        break;
      }
      needleIndex++;
    }
    if (end < 0) return;
  }
  let first = start;
  let needleIndex = characters.length - 1;
  for (let index = end - 1; index >= start; index--) {
    if (haystackCharacters[index] !== characters[needleIndex]) continue;
    if (!needleIndex) {
      first = index;
      break;
    }
    needleIndex--;
  }
  return calculateScore(needle, first, end);
}

function matrixBytes(width: number, needleLength: number, ascii: boolean) {
  const alignTo = (size: number, alignment: number) => Math.ceil(size / alignment) * alignment;
  const columns = width + 1 - needleLength;
  const rows = alignTo(width * (ascii ? 1 : 4) + width, 2) + needleLength * 2;
  return alignTo(rows, 8) + columns * 8 + columns * needleLength;
}

function scoreOptimalMatch(needle: FuzzyNeedle, start: number, greedyEnd: number, end: number, ascii: boolean) {
  const { characters } = needle;
  const needleLength = characters.length;
  const width = end - start;
  if (width * needleLength > maxMatrixCells || width > maxMatrixHaystackLength || needleLength > maxMatrixNeedleLength || matrixBytes(width, needleLength, ascii) > maxMatrixBytes) {
    return scoreGreedyMatch(needle, start, greedyEnd, ascii);
  }
  if (width > bonuses.length) {
    const size = Math.max(width, bonuses.length * 2);
    bonuses = new Uint8Array(size);
    currentScores = new Int32Array(size);
    currentConsecutive = new Uint8Array(size);
    nextScores = new Int32Array(size);
    nextConsecutive = new Uint8Array(size);
  }
  if (needleLength > rowOffsets.length) rowOffsets = new Int32Array(Math.max(needleLength, rowOffsets.length * 2));

  let previousClass = previousClassAt(start);
  let needleIndex = 0;
  let matched = false;
  for (let column = 0; column < width; column++) {
    const characterClass = haystackClasses[start + column];
    bonuses[column] = bonusFor(previousClass, characterClass);
    previousClass = characterClass;
    if (matched || haystackCharacters[start + column] !== characters[needleIndex]) continue;
    rowOffsets[needleIndex] = column;
    if (needleIndex === needleLength - 1) matched = true;
    else needleIndex++;
  }
  if (!matched) return;

  for (let column = 0; column < width; column++) {
    const first = haystackCharacters[start + column] === characters[0];
    currentScores[column] = first ? scoreMatch + bonuses[column] * bonusFirstCharMultiplier : 0;
    currentConsecutive[column] = first ? bonuses[column] : 0;
  }
  for (let row = 0; row + 1 < needleLength; row++) {
    const nextCharacter = characters[row + 1];
    const nextRowStart = rowOffsets[row + 1];
    let previousGapScore = 0;
    let previousMatchScore = 0;
    for (let column = rowOffsets[row]; column + 1 < width; column++) {
      const gapScore = Math.max(Math.max(0, previousMatchScore - penaltyGapStart), Math.max(0, previousGapScore - penaltyGapExtension));
      const matchScore = currentScores[column];
      if (column + 1 >= nextRowStart) {
        if (haystackCharacters[start + column + 1] !== nextCharacter) {
          nextScores[column + 1] = 0;
          nextConsecutive[column + 1] = 0;
        } else {
          const bonus = bonuses[column + 1];
          if (!matchScore) {
            nextScores[column + 1] = gapScore + bonus + scoreMatch;
            nextConsecutive[column + 1] = bonus;
          } else {
            let consecutiveBonus = Math.max(currentConsecutive[column], bonusConsecutive);
            if (bonus >= bonusBoundary && bonus > consecutiveBonus) consecutiveBonus = bonus;
            const scoreIfConsecutive = matchScore + Math.max(consecutiveBonus, bonus);
            const scoreAfterGap = gapScore + bonus;
            nextScores[column + 1] = Math.max(scoreIfConsecutive, scoreAfterGap) + scoreMatch;
            nextConsecutive[column + 1] = scoreIfConsecutive > scoreAfterGap ? consecutiveBonus : bonus;
          }
        }
      }
      previousGapScore = gapScore;
      previousMatchScore = matchScore;
    }
    [currentScores, nextScores] = [nextScores, currentScores];
    [currentConsecutive, nextConsecutive] = [nextConsecutive, currentConsecutive];
  }

  let best = 0;
  for (let column = rowOffsets[needleLength - 1]; column < width; column++) best = Math.max(best, currentScores[column]);
  return best;
}
