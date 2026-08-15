import type { ReactNode } from "react";

/**
 * 《论语·学而篇第一》— the opening passage of the Analects, in the shape the
 * reference typography uses: metadata, 引语, 原文, 译文, 评析.
 *
 * Shared by the horizontal and vertical stories so the two differ only by the
 * variant applied to the scope, not by their content. Classical Chinese is a
 * demanding test: dense Han runs, 「」 corner brackets whose fullwidth padding
 * needs trimming, mixed Latin and digits, and a quotation the flow has to carry
 * whichever direction it runs.
 */
export function AnalectsContent(): ReactNode {
  return (
    <>
      <h1>论语·学而篇第一</h1>
      <p>作者：孔子（前 551 年 9 月 28 日－前 479 年 4 月 11 日）</p>

      <h2>本篇引语</h2>
      <p>《学而》是《论语》第一篇的篇名。本篇共十六章，涉及诸多方面。其中重点是「吾日三省吾身」「节用而爱人，使民以时」「礼之用，和为贵」以及仁、孝、信等道德范畴。</p>

      <h2>原文</h2>
      <blockquote>子曰：「学而时习之，不亦说乎？有朋自远方来，不亦乐乎？人不知，而不愠，不亦君子乎？」</blockquote>

      <h2>译文</h2>
      <p>孔子说：「学了又时常温习和练习，不是很愉快吗？有志同道合的人从远方来，不是很令人高兴的吗？人家不了解我，我也不怨恨、恼怒，不也是一个有德的君子吗？」</p>

      <h2>评析</h2>
      <p>宋代著名学者朱熹对此章评价极高，说它是「入道之门，积德之基」。本章这三句话是人们非常熟悉的。历来的解释都是：学了以后，又时常温习和练习，不也高兴吗等等。三句话，一句一个意思，前后句子也没有意义上的必然联系。</p>
      <p>但也有人认为这样解释不符合原义，指出这里的「学」不是指学习，而是指学说或主张；「时」不能解为时常，而是时代或社会的意思，「习」不是温习，而是使用，引申为采用。</p>

      <h3>三个层次</h3>
      <ol>
        <li>学而时习之，不亦说乎 — 讲个人的进德修业。</li>
        <li>有朋自远方来，不亦乐乎 — 讲朋友间的切磋琢磨。</li>
        <li>人不知而不愠，不亦君子乎 — 讲个人的胸襟涵养。</li>
      </ol>
      <p>此外，对于文中「人不知」的后面，省略了宾语「之」，即「人家不知道我」。这里，不知道的内容是什么呢？就本章而言，是指「人家不知道我所讲述的」。</p>
    </>
  );
}
