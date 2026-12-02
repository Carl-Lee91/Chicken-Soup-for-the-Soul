// AI 답변 글 → 화면 블록. 모델은 인용을 「> 」 줄로, 출처를 「> — 」 줄로 쓴다(시스템 프롬프트).
export type AnswerBlock =
  { type: 'paragraph'; text: string } | { type: 'quote'; text: string; source?: string };

const QUOTE = /^>\s?/;
const SOURCE = /^[—–-]\s*/;

export function toAnswerBlocks(text: string): AnswerBlock[] {
  const blocks: AnswerBlock[] = [];
  for (const chunk of text.split(/\n{2,}/)) {
    const lines = chunk.split('\n').filter((l) => l.trim());
    if (!lines.length) continue;
    if (lines.every((l) => QUOTE.test(l))) {
      const body: string[] = [];
      let source: string | undefined;
      for (const raw of lines) {
        const line = raw.replace(QUOTE, '').trim();
        if (SOURCE.test(line)) source = line.replace(SOURCE, '').trim();
        else body.push(line);
      }
      blocks.push(
        source
          ? { type: 'quote', text: body.join('\n'), source }
          : { type: 'quote', text: body.join('\n') },
      );
    } else {
      blocks.push({ type: 'paragraph', text: lines.join('\n') });
    }
  }
  return blocks;
}
