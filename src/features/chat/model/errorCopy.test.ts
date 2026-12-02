import { describe, expect, it } from 'vitest';

import type { AiErrorCode } from '@/shared/api';

import { errorCopy } from './errorCopy';

describe('errorCopy', () => {
  it.each<[AiErrorCode, string, 'retry' | null]>([
    ['rate-limit', '지금 이야기를 듣는 사람이 많아요. 잠시 후 다시 보내 주세요.', 'retry'],
    ['unavailable', '지금 이야기를 듣는 사람이 많아요. 잠시 후 다시 보내 주세요.', 'retry'],
    ['blocked', '이 이야기에는 답을 만들지 못했어요. 조금 다르게 적어 다시 보내 주세요.', null],
    ['network', '연결이 끊겼어요. 인터넷을 확인하고 다시 보내 주세요.', 'retry'],
    ['not-configured', 'GEMINI_API_KEY 설정이 필요해요. 관리자에게 알려 주세요.', null],
    ['unknown', '답을 받지 못했어요. 다시 보내 주세요.', 'retry'],
  ])('%s', (code, text, action) => {
    expect(errorCopy(code)).toEqual({ text, action });
  });
});
