import type { ReactNode } from "react";

/**
 * 《論語·學而篇第一》in traditional characters, matching
 * {@link ./AnalectsContent | the simplified passage} sentence for sentence.
 *
 * A traditional demo has to carry traditional text: showing simplified glyphs
 * under `article-hant` would demonstrate nothing. The two differ in script
 * only, so the pages compare the typography rather than the content.
 */
export function AnalectsTraditional(): ReactNode {
  return (
    <>
      <h1>論語·學而篇第一</h1>
      <p>作者：孔子（前 551 年 9 月 28 日－前 479 年 4 月 11 日）</p>

      <h2>本篇引語</h2>
      <p>《學而》是《論語》第一篇的篇名。本篇共十六章，涉及諸多方面。其中重點是「吾日三省吾身」「節用而愛人，使民以時」「禮之用，和為貴」以及仁、孝、信等道德範疇。</p>

      <h2>原文</h2>
      <blockquote>子曰：「學而時習之，不亦說乎？有朋自遠方來，不亦樂乎？人不知，而不慍，不亦君子乎？」</blockquote>

      <h2>譯文</h2>
      <p>孔子說：「學了又時常溫習和練習，不是很愉快嗎？有志同道合的人從遠方來，不是很令人高興的嗎？人家不了解我，我也不怨恨、惱怒，不也是一個有德的君子嗎？」</p>

      <h2>評析</h2>
      <p>宋代著名學者朱熹對此章評價極高，說它是「入道之門，積德之基」。本章這三句話是人們非常熟悉的。歷來的解釋都是：學了以後，又時常溫習和練習，不也高興嗎等等。三句話，一句一個意思，前後句子也沒有意義上的必然聯繫。</p>
      <p>但也有人認為這樣解釋不符合原義，指出這裡的「學」不是指學習，而是指學說或主張；「時」不能解為時常，而是時代或社會的意思，「習」不是溫習，而是使用，引申為採用。</p>

      <h3>三個層次</h3>
      <ol>
        <li>學而時習之，不亦說乎 — 講個人的進德修業。</li>
        <li>有朋自遠方來，不亦樂乎 — 講朋友間的切磋琢磨。</li>
        <li>人不知而不慍，不亦君子乎 — 講個人的胸襟涵養。</li>
      </ol>
      <p>此外，對於文中「人不知」的後面，省略了賓語「之」，即「人家不知道我」。這裡，不知道的內容是什麼呢？就本章而言，是指「人家不知道我所講述的」。</p>
    </>
  );
}
