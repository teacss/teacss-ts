use std::borrow::Cow;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) struct CandidateSpan {
    pub(crate) start: usize,
    pub(crate) end: usize,
}

#[derive(Debug)]
pub(crate) struct CandidateSpans<'a> {
    pub(crate) storage: Cow<'a, str>,
    spans: Vec<CandidateSpan>,
}

impl<'a> CandidateSpans<'a> {
    pub(crate) fn iter(&self) -> impl ExactSizeIterator<Item = (CandidateSpan, &str)> {
        self.spans
            .iter()
            .copied()
            .map(|span| (span, &self.storage[span.start..span.end]))
    }

    pub(crate) fn candidate(&self, span: CandidateSpan) -> &str {
        &self.storage[span.start..span.end]
    }

    pub(crate) fn into_storage(self) -> Cow<'a, str> {
        self.storage
    }
}

#[derive(Default)]
struct LiteralState {
    closers: Vec<u8>,
    quote: Option<u8>,
}

fn char_at(code: &str, index: usize) -> Option<(char, usize)> {
    code.get(index..)?
        .chars()
        .next()
        .map(|character| (character, character.len_utf8()))
}

fn is_js_whitespace(character: char) -> bool {
    matches!(
        character,
        '\u{0009}'
            | '\u{000a}'
            | '\u{000b}'
            | '\u{000c}'
            | '\u{000d}'
            | '\u{0020}'
            | '\u{00a0}'
            | '\u{1680}'
            | '\u{2000}'
            ..='\u{200a}'
                | '\u{2028}'
                | '\u{2029}'
                | '\u{202f}'
                | '\u{205f}'
                | '\u{3000}'
                | '\u{feff}'
    )
}

fn is_split_boundary(character: char) -> bool {
    is_js_whitespace(character) || matches!(character, '"' | '\'' | '`' | ';' | '{' | '}')
}

fn is_line_break(character: char) -> bool {
    matches!(character, '\n' | '\r' | '\u{2028}' | '\u{2029}')
}

fn consume_literal(code: &str, index: usize, state: &mut LiteralState) -> Option<usize> {
    let character = *code.as_bytes().get(index)?;
    if let Some(quote) = state.quote {
        if character == b'\\' {
            let next = index + 1;
            return Some(char_at(code, next).map_or(code.len(), |(_, width)| next + width));
        }
        if character == quote {
            state.quote = None;
        }
        return Some(index + 1);
    }
    if !state.closers.is_empty() && matches!(character, b'"' | b'\'') {
        state.quote = Some(character);
        return Some(index + 1);
    }
    if !state.closers.is_empty() && character == b'\\' {
        let next = index + 1;
        return Some(char_at(code, next).map_or(code.len(), |(_, width)| next + width));
    }
    if matches!(character, b'(' | b'[') {
        state
            .closers
            .push(if character == b'(' { b')' } else { b']' });
        return Some(index + 1);
    }
    if state.closers.last().copied() == Some(character) {
        state.closers.pop();
        return Some(index + 1);
    }
    None
}

fn find_group_end(code: &str, open: usize) -> Option<usize> {
    let mut state = LiteralState::default();
    let mut index = open + 1;
    while index < code.len() {
        if let Some(next) = consume_literal(code, index, &mut state) {
            index = next;
            continue;
        }
        if code.as_bytes()[index] == b'}' && state.closers.is_empty() {
            return Some(index);
        }
        index += char_at(code, index).map_or(1, |(_, width)| width);
    }
    None
}

fn is_trailing_condition_boundary(character: char) -> bool {
    is_js_whitespace(character)
        || matches!(character, '"' | '\'' | '`' | ';' | '{' | '}' | ',' | ']')
}

fn read_trailing_conditions(code: &str, from: usize) -> (&str, usize) {
    if code.as_bytes().get(from) != Some(&b'@') {
        return ("", from);
    }

    let mut state = LiteralState::default();
    let mut index = from;
    while index < code.len() {
        if let Some(next) = consume_literal(code, index, &mut state) {
            index = next;
            continue;
        }
        let Some((character, width)) = char_at(code, index) else {
            break;
        };
        if state.closers.is_empty() && is_trailing_condition_boundary(character) {
            break;
        }
        index += width;
    }
    (&code[from..index], index)
}

fn split_declarations(body: &str) -> Vec<&str> {
    let mut declarations = Vec::new();
    let mut state = LiteralState::default();
    let mut start = 0;
    let mut index = 0;

    while index < body.len() {
        if let Some(next) = consume_literal(body, index, &mut state) {
            index = next;
            continue;
        }
        if body.as_bytes()[index] == b';' && state.closers.is_empty() {
            let declaration = body[start..index].trim_matches(is_js_whitespace);
            if !declaration.is_empty() {
                declarations.push(declaration);
            }
            start = index + 1;
        }
        index += char_at(body, index).map_or(1, |(_, width)| width);
    }

    let declaration = body[start..].trim_matches(is_js_whitespace);
    if !declaration.is_empty() {
        declarations.push(declaration);
    }
    declarations
}

fn has_host_expression_boundary(code: &str, open: usize) -> bool {
    code[..open]
        .chars()
        .rev()
        .find(|character| !is_js_whitespace(*character))
        .is_some_and(|character| "=([{,:>)$".contains(character))
}

fn expand_groups(code: &str) -> Cow<'_, str> {
    if !code.contains('{') {
        return Cow::Borrowed(code);
    }

    let mut output = String::with_capacity(code.len());
    let mut changed = false;
    let mut index = 0;
    while index < code.len() {
        if code.as_bytes()[index] != b'{' {
            let width = char_at(code, index).map_or(1, |(_, width)| width);
            output.push_str(&code[index..index + width]);
            index += width;
            continue;
        }

        let Some(end) = find_group_end(code, index) else {
            output.push_str(&code[index..]);
            break;
        };
        let body = &code[index + 1..end];
        let (conditions, after) = read_trailing_conditions(code, end + 1);
        let declarations = split_declarations(body);
        let should_expand = !declarations.is_empty()
            && (declarations.len() > 1
                || !conditions.is_empty()
                || !has_host_expression_boundary(code, index));

        if !should_expand {
            output.push('{');
            index += 1;
            continue;
        }

        changed = true;
        for (declaration_index, declaration) in declarations.iter().enumerate() {
            if declaration_index > 0 {
                output.push(' ');
            }
            output.push_str(declaration);
            output.push_str(conditions);
        }
        index = after;
    }

    if changed {
        Cow::Owned(output)
    } else {
        Cow::Borrowed(code)
    }
}

fn is_ascii_identifier_byte(character: u8) -> bool {
    character.is_ascii_alphanumeric() || matches!(character, b'_' | b'$' | b'-')
}

fn skip_whitespace(code: &str, mut index: usize, end: usize) -> usize {
    while index < end {
        let Some((character, width)) = char_at(code, index) else {
            break;
        };
        if !is_js_whitespace(character) {
            break;
        }
        index += width;
    }
    index
}

fn previous_char(code: &str, end: usize) -> Option<(usize, char)> {
    code.get(..end)?.char_indices().next_back()
}

fn is_host_string_array_value(code: &str, start: usize, end: usize) -> bool {
    let content_end = end - 1;
    let mut index = start + 1;
    let mut values = 0;

    while index < content_end {
        index = skip_whitespace(code, index, content_end);
        let quote = *code.as_bytes().get(index).unwrap_or(&0);
        if !matches!(quote, b'"' | b'\'' | b'`') {
            return false;
        }
        index += 1;

        let mut closed = false;
        while index < content_end {
            let character = code.as_bytes()[index];
            if character == b'\\' {
                let next = index + 1;
                index = char_at(code, next).map_or(code.len(), |(_, width)| next + width);
            } else if character == quote {
                index += 1;
                closed = true;
                break;
            } else {
                index += char_at(code, index).map_or(1, |(_, width)| width);
            }
        }
        if !closed {
            return false;
        }
        values += 1;

        index = skip_whitespace(code, index, content_end);
        if index == content_end {
            break;
        }
        if code.as_bytes()[index] != b',' {
            return false;
        }
        index += 1;
        index = skip_whitespace(code, index, content_end);
        if index == content_end {
            break;
        }
    }
    if values == 0 {
        return false;
    }

    let mut prefix_start = start - 1;
    while prefix_start > 0 && is_ascii_identifier_byte(code.as_bytes()[prefix_start - 1]) {
        prefix_start -= 1;
    }
    let mut before = prefix_start;
    while let Some((position, character)) = previous_char(code, before) {
        if !is_js_whitespace(character) {
            return "=({,[".contains(character);
        }
        before = position;
    }
    false
}

fn needs_bracket_ranges(code: &str) -> bool {
    let mut depth = 0;

    for &character in code.as_bytes() {
        if character == b'[' {
            depth += 1;
            continue;
        }
        if depth == 0 {
            continue;
        }
        if character == b']' {
            depth -= 1;
            continue;
        }
        if !character.is_ascii()
            || matches!(
                character,
                b'\t'
                    | b'\n'
                    | 0x0b
                    | 0x0c
                    | b'\r'
                    | b' '
                    | b'"'
                    | b'\''
                    | b'`'
                    | b';'
                    | b'{'
                    | b'}'
                    | b'\\'
            )
        {
            return true;
        }
    }

    false
}

fn bracket_ranges(code: &str) -> Vec<(usize, usize)> {
    let mut stack = Vec::new();
    let mut candidates = Vec::new();
    let mut quoted_ranges = Vec::new();
    let mut quote = None;
    let mut quote_start = 0;
    let mut last_split_boundary = None;
    let mut index = 0;

    while index < code.len() {
        let character = code.as_bytes()[index];
        if stack.is_empty() {
            if character == b'[' {
                stack.push(index);
                quoted_ranges.clear();
            }
            index += char_at(code, index).map_or(1, |(_, width)| width);
            continue;
        }

        let (decoded, width) = char_at(code, index).unwrap_or(('\0', 1));
        if is_split_boundary(decoded) {
            last_split_boundary = Some(index);
        }
        if is_line_break(decoded) {
            stack.clear();
            quoted_ranges.clear();
            quote = None;
            index += width;
            continue;
        }
        if let Some(active_quote) = quote {
            if character == b'\\' {
                let next = index + 1;
                if let Some((escaped, escaped_width)) = char_at(code, next) {
                    if is_line_break(escaped) {
                        stack.clear();
                        quoted_ranges.clear();
                        quote = None;
                    } else if is_split_boundary(escaped) {
                        last_split_boundary = Some(next);
                    }
                    index = next + escaped_width;
                } else {
                    index = code.len();
                }
            } else {
                if character == active_quote {
                    quoted_ranges.push((quote_start + 1, index));
                    quote = None;
                }
                index += width;
            }
            continue;
        }

        if matches!(character, b'"' | b'\'') {
            quote = Some(character);
            quote_start = index;
            index += 1;
        } else if character == b'\\' {
            let next = index + 1;
            if let Some((escaped, escaped_width)) = char_at(code, next) {
                if is_line_break(escaped) {
                    stack.clear();
                    quoted_ranges.clear();
                    quote = None;
                }
                if is_split_boundary(escaped) {
                    last_split_boundary = Some(next);
                }
                index = next + escaped_width;
            } else {
                index = code.len();
            }
        } else if character == b'[' {
            stack.push(index);
            index += 1;
        } else if character == b']' {
            let start = stack
                .pop()
                .expect("a closing bracket requires an open bracket");
            let end = index + 1;
            let mut candidate = false;
            if end != start + 2 && last_split_boundary.is_some_and(|boundary| boundary > start) {
                let attached_to_value = matches!(
                    code.as_bytes().get(start.wrapping_sub(1)),
                    Some(b':' | b'@')
                );
                let attached_to_declaration = code.as_bytes().get(end) == Some(&b':')
                    && code
                        .get(end + 1..)
                        .and_then(|rest| rest.chars().next())
                        .is_some_and(|next| !is_split_boundary(next));
                candidate = (attached_to_value && !is_host_string_array_value(code, start, end))
                    || attached_to_declaration;
                if candidate {
                    candidates.push((start, end));
                }
            }

            if stack.is_empty() {
                if !candidate {
                    for &(quoted_start, quoted_end) in &quoted_ranges {
                        for (nested_start, nested_end) in
                            bracket_ranges(&code[quoted_start..quoted_end])
                        {
                            candidates
                                .push((quoted_start + nested_start, quoted_start + nested_end));
                        }
                    }
                }
                quoted_ranges.clear();
            }
            index += 1;
        } else {
            index += width;
        }
    }

    candidates
        .sort_unstable_by(|left, right| left.0.cmp(&right.0).then_with(|| right.1.cmp(&left.1)));
    let mut ranges: Vec<(usize, usize)> = Vec::new();
    for candidate in candidates {
        if ranges
            .last()
            .is_none_or(|previous| candidate.0 >= previous.1)
        {
            ranges.push(candidate);
        }
    }
    ranges
}

fn visit_split_candidate_spans(
    code: &str,
    protected_ranges: &[(usize, usize)],
    visitor: &mut impl FnMut(usize, usize),
) {
    if protected_ranges.is_empty() && code.is_ascii() {
        visit_ascii_candidate_spans(code, visitor);
        return;
    }

    let mut token_start = None;
    let mut range_index = 0;
    let mut index = 0;

    while index < code.len() {
        if protected_ranges
            .get(range_index)
            .is_some_and(|range| range.0 == index)
        {
            token_start.get_or_insert(index);
            index = protected_ranges[range_index].1;
            range_index += 1;
            continue;
        }

        let Some((character, width)) = char_at(code, index) else {
            break;
        };
        let prefixed_boundary = matches!(character, '\\' | ':')
            && char_at(code, index + width).is_some_and(|(next, _)| is_split_boundary(next));
        if is_split_boundary(character) || prefixed_boundary {
            if let Some(start) = token_start.take() {
                visitor(start, index);
            }
            if prefixed_boundary {
                index += width;
            }
            while let Some((boundary, boundary_width)) = char_at(code, index) {
                if !is_split_boundary(boundary) {
                    break;
                }
                index += boundary_width;
            }
            continue;
        }

        token_start.get_or_insert(index);
        index += width;
    }

    if let Some(start) = token_start {
        visitor(start, code.len());
    }
}

fn visit_ascii_candidate_spans(code: &str, visitor: &mut impl FnMut(usize, usize)) {
    fn is_boundary(character: u8) -> bool {
        matches!(
            character,
            b'\t' | b'\n' | 0x0b | 0x0c | b'\r' | b' ' | b'"' | b'\'' | b'`' | b';' | b'{' | b'}'
        )
    }

    let bytes = code.as_bytes();
    let mut token_start = None;
    let mut index = 0;

    while index < bytes.len() {
        let character = bytes[index];
        let prefixed_boundary = matches!(character, b'\\' | b':')
            && bytes.get(index + 1).is_some_and(|next| is_boundary(*next));
        if is_boundary(character) || prefixed_boundary {
            if let Some(start) = token_start.take() {
                visitor(start, index);
            }
            if prefixed_boundary {
                index += 1;
            }
            while bytes.get(index).is_some_and(|next| is_boundary(*next)) {
                index += 1;
            }
            continue;
        }

        token_start.get_or_insert(index);
        index += 1;
    }

    if let Some(start) = token_start {
        visitor(start, code.len());
    }
}

fn visit_split_candidates(
    code: &str,
    protected_ranges: &[(usize, usize)],
    visitor: &mut impl FnMut(&str),
) {
    visit_split_candidate_spans(code, protected_ranges, &mut |start, end| {
        visitor(&code[start..end]);
    });
}

pub(crate) fn visit_candidates(code: &str, mut visitor: impl FnMut(&str)) {
    let expanded = expand_groups(code);
    let ranges = if expanded.contains('[') && needs_bracket_ranges(&expanded) {
        bracket_ranges(&expanded)
    } else {
        Vec::new()
    };
    visit_split_candidates(&expanded, &ranges, &mut visitor);
}

pub(crate) fn extract_candidate_spans(code: &str) -> CandidateSpans<'_> {
    let storage = expand_groups(code);
    let ranges = if storage.contains('[') && needs_bracket_ranges(&storage) {
        bracket_ranges(&storage)
    } else {
        Vec::new()
    };
    let mut spans = Vec::new();
    visit_split_candidate_spans(&storage, &ranges, &mut |start, end| {
        spans.push(CandidateSpan { start, end });
    });
    CandidateSpans { storage, spans }
}

/// Extract non-empty TeaCSS candidate strings in source order.
///
/// The extractor is vocabulary-neutral: it preserves possible candidates and
/// deliberately does not validate or deduplicate them.
pub fn extract_candidates(code: &str) -> Vec<String> {
    let mut candidates = Vec::new();
    visit_candidates(code, |candidate| candidates.push(candidate.to_owned()));
    candidates
}

#[cfg(test)]
mod tests {
    use std::borrow::Cow;

    use super::{
        extract_candidate_spans, extract_candidates, needs_bracket_ranges, visit_candidates,
    };

    fn visited_candidates(code: &str) -> Vec<String> {
        let mut candidates = Vec::new();
        visit_candidates(code, |candidate| candidates.push(candidate.to_owned()));
        candidates
    }

    #[test]
    fn candidate_visitor_matches_public_extractor_for_direct_candidates() {
        let code = "p:4 m:2 p:4";

        assert_eq!(visited_candidates(code), extract_candidates(code));
    }

    #[test]
    fn candidate_visitor_matches_public_extractor_for_groups() {
        let code = "{p:4;m:2}@hover@md";

        assert_eq!(visited_candidates(code), extract_candidates(code));
    }

    #[test]
    fn candidate_visitor_matches_public_extractor_for_unicode() {
        let code = "p:4\u{3000}m:[å b]";

        assert_eq!(visited_candidates(code), extract_candidates(code));
    }

    #[test]
    fn candidate_visitor_matches_public_extractor_for_unclosed_literals() {
        let code = "p:[unterminated flex";

        assert_eq!(visited_candidates(code), extract_candidates(code));
    }

    #[test]
    fn simple_ascii_brackets_do_not_need_full_range_analysis() {
        assert!(!needs_bracket_ranges("p:[1px]"));
        assert!(!needs_bracket_ranges("grid:[repeat(3,[1px])]"));
        assert!(!needs_bracket_ranges("p:[unterminated"));
    }

    #[test]
    fn complex_brackets_keep_full_range_analysis() {
        assert!(needs_bracket_ranges("p:[a b]"));
        assert!(needs_bracket_ranges(r#"content:["hello"]"#));
        assert!(needs_bracket_ranges(r#"const values = ["p:4", "m:2"]"#));
        assert!(needs_bracket_ranges("p:[å]"));
        assert!(needs_bracket_ranges(r"p:[a\ b]"));
        assert!(needs_bracket_ranges("p:[unterminated flex"));
        assert!(needs_bracket_ranges("p:[a\nb]"));
    }

    #[test]
    fn candidate_spans_borrow_direct_source_storage() {
        let extracted = extract_candidate_spans("p:4 m:2 p:4");

        assert!(matches!(extracted.storage, Cow::Borrowed(_)));
        let candidates = extracted
            .iter()
            .map(|(_, candidate)| candidate)
            .collect::<Vec<_>>();
        let offsets = extracted
            .iter()
            .map(|(span, _)| (span.start, span.end))
            .collect::<Vec<_>>();
        assert_eq!(candidates, ["p:4", "m:2", "p:4"]);
        assert_eq!(offsets, [(0, 3), (4, 7), (8, 11)]);
    }

    #[test]
    fn candidate_spans_own_cross_line_group_expansion() {
        let extracted = extract_candidate_spans("{p:4;\nm:2}@hover");

        assert!(matches!(extracted.storage, Cow::Owned(_)));
        let candidates = extracted
            .iter()
            .map(|(_, candidate)| candidate)
            .collect::<Vec<_>>();
        let offsets = extracted
            .iter()
            .map(|(span, _)| (span.start, span.end))
            .collect::<Vec<_>>();
        assert_eq!(candidates, ["p:4@hover", "m:2@hover"]);
        assert_eq!(offsets, [(0, 9), (10, 19)]);
    }

    #[test]
    fn candidate_spans_borrow_source_when_host_braces_do_not_expand() {
        let code = "const value = { padding: 4 }; p:4";
        let extracted = extract_candidate_spans(code);

        assert!(matches!(extracted.storage, Cow::Borrowed(_)));
        assert_eq!(
            extracted
                .iter()
                .map(|(_, candidate)| candidate)
                .collect::<Vec<_>>(),
            extract_candidates(code)
        );
    }

    #[test]
    fn candidate_spans_preserve_unicode_and_complex_brackets() {
        let extracted = extract_candidate_spans("m:[a\u{00a0}b] content:[\"hello world\"] p:4");

        assert_eq!(
            extracted
                .iter()
                .map(|(_, candidate)| candidate)
                .collect::<Vec<_>>(),
            ["m:[a\u{00a0}b]", r#"content:["hello world"]"#, "p:4"]
        );
    }
}
