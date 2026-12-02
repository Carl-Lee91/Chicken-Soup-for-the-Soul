import { describe, expect, it } from 'vitest';

import {
  MAX_INPUT_LENGTH,
  MAX_TURNS,
  countTurns,
  inputLength,
  validateInput,
} from './conversation';
import type { ChatMessage } from './conversation';

const user = (text: string): ChatMessage => ({ id: text, role: 'user', text });
const ai = (text: string): ChatMessage => ({ id: `a-${text}`, role: 'assistant', text });

describe('validateInput', () => {
  it('앞뒤 공백을 지우고 보낸다', () => {
    expect(validateInput('  힘들어요 \n')).toEqual({ ok: true, text: '힘들어요' });
  });

  it('비어 있으면 보내지 않는다', () => {
    expect(validateInput('   \n ')).toEqual({ ok: false, reason: 'empty' });
  });

  it(`${MAX_INPUT_LENGTH}자까지 보낼 수 있다`, () => {
    expect(validateInput('가'.repeat(MAX_INPUT_LENGTH)).ok).toBe(true);
    expect(validateInput('가'.repeat(MAX_INPUT_LENGTH + 1))).toEqual({
      ok: false,
      reason: 'too-long',
    });
  });

  it('이모지는 한 글자로 센다', () => {
    expect(inputLength('😢😢')).toBe(2);
  });
});

describe('countTurns', () => {
  it('사용자가 보낸 말만 센다', () => {
    expect(countTurns([user('1'), ai('1'), user('2')])).toBe(2);
  });

  it(`한 대화는 ${MAX_TURNS}번 주고받기까지다`, () => {
    expect(MAX_TURNS).toBe(20);
  });
});
