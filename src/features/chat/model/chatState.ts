import { MAX_TURNS, countTurns } from '@/entities/conversation';
import type { ChatMessage } from '@/entities/conversation';
import type { AiErrorCode, AiTurn } from '@/shared/api';

// 대화 화면 상태(CHT-01~03 · SAF-01). 전이 규칙은 순수 함수로 둔다(CLAUDE.md 「상태 관리」).

export type ChatStatus = 'idle' | 'streaming' | 'error';

export type ChatState = {
  messages: ChatMessage[];
  status: ChatStatus;
  error: AiErrorCode | null;
};

export type ChatAction =
  | { type: 'send'; userId: string; assistantId: string; text: string }
  | { type: 'meta'; crisis: boolean }
  | { type: 'delta'; text: string }
  | { type: 'done' }
  | { type: 'fail'; code: AiErrorCode }
  | { type: 'stopped' }
  | { type: 'retry'; assistantId: string }
  | { type: 'reset' };

export const initialChatState: ChatState = { messages: [], status: 'idle', error: null };

const emptyAnswer = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  text: '',
  crisis: false,
});

function updateLastAnswer(messages: ChatMessage[], update: (m: ChatMessage) => ChatMessage) {
  const last = messages.at(-1);
  if (!last || last.role !== 'assistant') return messages;
  return [...messages.slice(0, -1), update(last)];
}

/** 아무것도 오지 않은 빈 답변은 지운다. 위기 카드가 뜬 답변은 남긴다. */
function dropEmptyAnswer(messages: ChatMessage[]) {
  const last = messages.at(-1);
  if (last?.role === 'assistant' && !last.text && !last.crisis) return messages.slice(0, -1);
  return messages;
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'send':
      return {
        status: 'streaming',
        error: null,
        messages: [
          ...state.messages,
          { id: action.userId, role: 'user', text: action.text },
          emptyAnswer(action.assistantId),
        ],
      };
    case 'meta':
      return {
        ...state,
        messages: updateLastAnswer(state.messages, (m) => ({
          ...m,
          crisis: Boolean(m.crisis) || action.crisis,
        })),
      };
    case 'delta':
      return {
        ...state,
        messages: updateLastAnswer(state.messages, (m) => ({ ...m, text: m.text + action.text })),
      };
    case 'done':
      return { ...state, status: 'idle', messages: dropEmptyAnswer(state.messages) };
    case 'fail':
      return { status: 'error', error: action.code, messages: dropEmptyAnswer(state.messages) };
    case 'stopped':
      return { ...state, status: 'idle', messages: dropEmptyAnswer(state.messages) };
    case 'retry': {
      // 실패한 답변 자리(위기 카드만 남은 빈 답변 포함)를 새 빈 답변으로 바꾼다.
      const base =
        state.messages.at(-1)?.role === 'assistant' ? state.messages.slice(0, -1) : state.messages;
      return {
        status: 'streaming',
        error: null,
        messages: [...base, emptyAnswer(action.assistantId)],
      };
    }
    case 'reset':
      return initialChatState;
  }
}

/** 서버로 보낼 대화 기록. 빈 답변은 뺀다. */
export function requestTurns(messages: readonly ChatMessage[]): AiTurn[] {
  return messages
    .filter((m) => m.role === 'user' || m.text.trim())
    .map((m) => ({ role: m.role, text: m.text }));
}

export function turnLimitReached(messages: readonly ChatMessage[]): boolean {
  return countTurns(messages) >= MAX_TURNS;
}
