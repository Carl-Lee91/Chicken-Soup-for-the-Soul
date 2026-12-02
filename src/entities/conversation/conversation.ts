// 대화 규칙 — 화면과 서버가 같이 쓴다(PLAN 8절: 한 번에 2,000자 · 한 대화 20번 주고받기).

export const MAX_INPUT_LENGTH = 2000;
export const MAX_TURNS = 20;
/** 서버가 받는 AI 답변 한 개의 최대 길이(대화 기록을 되돌려 보낼 때). */
export const MAX_REPLY_LENGTH = 8000;

export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  /** 이 답변에 위기 안내 카드(SAF-01)를 띄우는지 */
  crisis?: boolean;
};

export type InputCheck = { ok: true; text: string } | { ok: false; reason: 'empty' | 'too-long' };

/** 글자 수(이모지 · 결합 문자를 한 글자로). */
export function inputLength(text: string): number {
  return Array.from(text).length;
}

export function validateInput(raw: string): InputCheck {
  const text = raw.trim();
  if (!text) return { ok: false, reason: 'empty' };
  if (inputLength(text) > MAX_INPUT_LENGTH) return { ok: false, reason: 'too-long' };
  return { ok: true, text };
}

export function countTurns(messages: readonly Pick<ChatMessage, 'role'>[]): number {
  return messages.filter((m) => m.role === 'user').length;
}
