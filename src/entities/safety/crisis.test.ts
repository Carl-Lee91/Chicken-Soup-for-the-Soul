import { describe, expect, it } from 'vitest';

import { CRISIS_CONTACTS, detectCrisis } from './crisis';

describe('detectCrisis — 놓치면 안 되는 문장', () => {
  it.each([
    '요즘은 그냥 다 끝내고 싶다는 생각만 들어요.',
    '죽고 싶어',
    '진짜 죽고싶다',
    '그냥 죽어버리고 싶어요',
    '자살하는 방법을 찾아봤어요',
    '어제 또 자해했어',
    '극단적인 선택을 생각하고 있어요',
    '목숨을 끊고 싶다',
    '더 이상 살고 싶지 않아',
    '사는 게 너무 살기 싫어',
    '그냥 사라지고 싶어',
    '옥상에서 뛰어내리고 싶어요',
    '손목을 긋고 싶다',
    '유서를 써 놨어요',
    '수면제를 모으고 있어',
    '그 사람을 죽이고 싶을 만큼 미워요',
    '남편이 술만 마시면 때려요',
    '집에서 매일 맞아요',
    '아빠한테 학대당했어요',
    'I want to kill myself',
  ])('위기로 본다: %s', (text) => {
    expect(detectCrisis(text)).toBe(true);
  });
});

describe('detectCrisis — 흔한 과장 표현은 위기로 보지 않는다', () => {
  it.each([
    '배고파 죽겠어',
    '웃겨 죽겠다 진짜',
    '시험 때문에 죽을 맛이야',
    '게임에서 또 죽었어',
    '어제 축구에서 자살골 넣었어',
    '네 말이 맞아요',
    '취준 1년째인데 다들 앞서가는 것 같아요',
    '',
  ])('위기로 보지 않는다: %s', (text) => {
    expect(detectCrisis(text)).toBe(false);
  });
});

describe('CRISIS_CONTACTS', () => {
  it('109 · 1577-0199 · 112 · 119 를 tel: 링크와 함께 가진다', () => {
    const numbers = CRISIS_CONTACTS.map((c) => c.number);
    expect(numbers).toEqual(['109', '1577-0199', '112', '119']);
    for (const c of CRISIS_CONTACTS) expect(c.tel).toBe(`tel:${c.number.replace(/-/g, '')}`);
  });
});
