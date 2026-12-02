import { describe, expect, it } from 'vitest';

import { MASK, maskPersonalInfo } from './pii';

describe('maskPersonalInfo — 가린다', () => {
  it.each([
    ['제 번호는 010-1234-5678 이에요', `제 번호는 ${MASK} 이에요`],
    ['01012345678로 연락 주세요', `${MASK}로 연락 주세요`],
    ['+82 10 1234 5678', MASK],
    ['회사 02-123-4567', `회사 ${MASK}`],
    ['메일은 kim.min+test@example.co.kr 입니다', `메일은 ${MASK} 입니다`],
    ['주민번호 900101-1234567', `주민번호 ${MASK}`],
    ['카드 1234-5678-9012-3456 결제', `카드 ${MASK} 결제`],
    ['카드 1234567890123456', `카드 ${MASK}`],
  ])('%s', (input, expected) => {
    expect(maskPersonalInfo(input)).toBe(expected);
  });
});

describe('maskPersonalInfo — 평범한 숫자는 그대로 둔다', () => {
  it.each([
    '2024년 3월부터 1년째 취준 중이에요',
    '오후 10시 30분에 잠들어요',
    '월급이 3,000,000원이에요',
    '109에 전화해 봤어요',
    '정신건강위기상담 1577-0199',
    '시험까지 D-30',
  ])('%s', (input) => {
    expect(maskPersonalInfo(input)).toBe(input);
  });
});
