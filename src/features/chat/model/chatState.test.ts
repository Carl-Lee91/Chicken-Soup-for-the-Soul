import { describe, expect, it } from 'vitest';

import { MAX_TURNS } from '@/entities/conversation';

import { chatReducer, initialChatState, requestTurns, turnLimitReached } from './chatState';
import type { ChatState } from './chatState';

const send = (state: ChatState, text: string, n = 1) =>
  chatReducer(state, { type: 'send', userId: `u${n}`, assistantId: `a${n}`, text });

describe('chatReducer', () => {
  it('보내면 내 말과 빈 답변을 붙이고 답을 기다린다', () => {
    const s = send(initialChatState, '힘들어요');
    expect(s.status).toBe('streaming');
    expect(s.messages).toEqual([
      { id: 'u1', role: 'user', text: '힘들어요' },
      { id: 'a1', role: 'assistant', text: '', crisis: false },
    ]);
  });

  it('조각을 이어 붙이고, 끝나면 다시 보낼 수 있다', () => {
    let s = send(initialChatState, '힘들어요');
    s = chatReducer(s, { type: 'delta', text: '들었어. ' });
    s = chatReducer(s, { type: 'delta', text: '괜찮아.' });
    s = chatReducer(s, { type: 'done' });
    expect(s.messages[1].text).toBe('들었어. 괜찮아.');
    expect(s.status).toBe('idle');
  });

  it('위기 표시는 한 번 켜지면 꺼지지 않는다', () => {
    let s = send(initialChatState, '…');
    s = chatReducer(s, { type: 'meta', crisis: true });
    s = chatReducer(s, { type: 'meta', crisis: false });
    expect(s.messages[1].crisis).toBe(true);
  });

  it('오류가 나면 빈 답변을 지우고 오류 종류를 남긴다(내 말은 남긴다)', () => {
    let s = send(initialChatState, '힘들어요');
    s = chatReducer(s, { type: 'fail', code: 'rate-limit' });
    expect(s.status).toBe('error');
    expect(s.error).toBe('rate-limit');
    expect(s.messages).toEqual([{ id: 'u1', role: 'user', text: '힘들어요' }]);
  });

  it('위기 카드가 뜬 답변은 오류가 나도 남긴다', () => {
    let s = send(initialChatState, '죽고 싶어');
    s = chatReducer(s, { type: 'meta', crisis: true });
    s = chatReducer(s, { type: 'fail', code: 'not-configured' });
    expect(s.messages[1]).toMatchObject({ role: 'assistant', crisis: true, text: '' });
  });

  it('다시 보내기는 마지막 내 말에 새 빈 답변을 붙인다', () => {
    let s = send(initialChatState, '힘들어요');
    s = chatReducer(s, { type: 'fail', code: 'network' });
    s = chatReducer(s, { type: 'retry', assistantId: 'a2' });
    expect(s.status).toBe('streaming');
    expect(s.error).toBeNull();
    expect(s.messages.map((m) => m.id)).toEqual(['u1', 'a2']);
  });

  it('멈추면 쓰던 답은 남기고, 아무것도 안 왔으면 지운다', () => {
    let s = send(initialChatState, '힘들어요');
    s = chatReducer(s, { type: 'delta', text: '들었' });
    expect(chatReducer(s, { type: 'stopped' }).messages[1].text).toBe('들었');
    const empty = send(initialChatState, '힘들어요');
    expect(chatReducer(empty, { type: 'stopped' }).messages).toHaveLength(1);
  });

  it('새 대화는 처음으로 돌아간다', () => {
    const s = send(initialChatState, '힘들어요');
    expect(chatReducer(s, { type: 'reset' })).toEqual(initialChatState);
  });
});

describe('requestTurns', () => {
  it('서버로 보낼 대화 기록(빈 답변 제외)을 만든다', () => {
    let s = send(initialChatState, '첫 말');
    s = chatReducer(s, { type: 'delta', text: '첫 답' });
    s = chatReducer(s, { type: 'done' });
    s = send(s, '둘째 말', 2);
    expect(requestTurns(s.messages)).toEqual([
      { role: 'user', text: '첫 말' },
      { role: 'assistant', text: '첫 답' },
      { role: 'user', text: '둘째 말' },
    ]);
  });
});

describe('turnLimitReached', () => {
  it(`${MAX_TURNS}번 보내면 더 보낼 수 없다`, () => {
    let s = initialChatState;
    for (let i = 1; i <= MAX_TURNS; i++) {
      s = send(s, `말 ${i}`, i);
      s = chatReducer(s, { type: 'done' });
    }
    expect(turnLimitReached(s.messages)).toBe(true);
    expect(turnLimitReached(s.messages.slice(0, -2))).toBe(false);
  });
});
