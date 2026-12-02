import type { AiErrorCode } from '@/shared/api';

// 오류마다 「다음에 무엇을 하면 되는지」(CLAUDE.md). Figma CHT-03 의 오류 종류별 문구와 같게 유지한다.
export type ErrorCopy = { text: string; action: 'retry' | null };

const BUSY = '지금 이야기를 듣는 사람이 많아요. 잠시 후 다시 보내 주세요.';

const COPY: Record<AiErrorCode, ErrorCopy> = {
  'rate-limit': { text: BUSY, action: 'retry' },
  unavailable: { text: BUSY, action: 'retry' },
  blocked: {
    text: '이 이야기에는 답을 만들지 못했어요. 조금 다르게 적어 다시 보내 주세요.',
    action: null,
  },
  network: { text: '연결이 끊겼어요. 인터넷을 확인하고 다시 보내 주세요.', action: 'retry' },
  'not-configured': {
    text: 'GEMINI_API_KEY 설정이 필요해요. 관리자에게 알려 주세요.',
    action: null,
  },
  aborted: { text: '답변을 멈췄어요.', action: 'retry' },
  unknown: { text: '답을 받지 못했어요. 다시 보내 주세요.', action: 'retry' },
};

export function errorCopy(code: AiErrorCode): ErrorCopy {
  return COPY[code];
}
