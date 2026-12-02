import { describe, expect, it } from 'vitest';

import { CRISIS_CONTACTS } from '@/entities/safety';

import { SAFETY_MARKER } from './safetyMarker';
import { SYSTEM_PROMPT } from './systemPrompt';

describe('SYSTEM_PROMPT', () => {
  it('말투 규칙(PLAN 6.1)과 금지 사항을 담는다', () => {
    expect(SYSTEM_PROMPT).toContain('반말');
    expect(SYSTEM_PROMPT).toContain('친구');
    expect(SYSTEM_PROMPT).toContain('STOP 띵킹');
    expect(SYSTEM_PROMPT).toContain('욕설');
    expect(SYSTEM_PROMPT).toContain('지어낸 인용');
    expect(SYSTEM_PROMPT).toContain('이름을 지어내지 말고');
  });

  it('위기 표시와 상담 번호(entities/safety 상수)를 담는다', () => {
    expect(SYSTEM_PROMPT).toContain(SAFETY_MARKER);
    for (const c of CRISIS_CONTACTS) expect(SYSTEM_PROMPT).toContain(c.number);
  });

  it('가린 개인정보 표시를 안내한다', () => {
    expect(SYSTEM_PROMPT).toContain('[가림]');
  });
});
