export type AiTurn = { role: 'user' | 'assistant'; text: string };

export type AiReplyRequest = {
  system: string;
  turns: AiTurn[];
  signal?: AbortSignal;
};

/** AI 제공사 어댑터. 제공사를 바꿀 때는 이 모양만 맞추면 된다(CLAUDE.md 「AI 답변 · 안전」). */
export type AiAdapter = {
  streamReply(request: AiReplyRequest): AsyncIterable<string>;
};
