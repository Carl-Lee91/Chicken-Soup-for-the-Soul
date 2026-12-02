import { toAnswerBlocks } from '../lib/answerBlocks';
import QuoteBlock from './QuoteBlock';
import TypingIndicator from './TypingIndicator';

// Figma AnswerBlock — 말풍선 없이 본문으로. 위에 세이지 표시 「김치찌개」.
export default function AnswerBlock({ text, streaming }: { text: string; streaming: boolean }) {
  const blocks = toAnswerBlocks(text);
  return (
    <article className="flex flex-col gap-3" aria-label="김치찌개의 답">
      <p className="flex items-center gap-1.5 text-caption text-accent-default" aria-hidden="true">
        <span className="size-2 rounded-full bg-accent-default" />
        김치찌개
      </p>
      {blocks.map((block, i) =>
        block.type === 'quote' ? (
          <QuoteBlock key={i} text={block.text} source={block.source} />
        ) : (
          <p key={i} className="text-body-1 break-words whitespace-pre-wrap text-fg-primary">
            {block.text}
          </p>
        ),
      )}
      {streaming && <TypingIndicator />}
    </article>
  );
}
