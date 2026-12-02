import { describe, expect, it } from 'vitest';

import { cx } from './cx';

describe('cx', () => {
  it('참인 클래스만 공백 하나로 잇는다', () => {
    expect(cx('a', false, 'b', null, undefined, '', 'c')).toBe('a b c');
  });

  it('객체는 값이 참인 키만 넣는다', () => {
    expect(cx('base', { active: true, disabled: false })).toBe('base active');
  });

  it('아무것도 없으면 빈 문자열이다', () => {
    expect(cx()).toBe('');
    expect(cx(false, null, { hidden: false })).toBe('');
  });
});
