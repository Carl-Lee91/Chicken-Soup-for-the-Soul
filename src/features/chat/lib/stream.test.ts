import { describe, expect, it } from 'vitest';

import { createEventParser, encodeEvent } from './stream';
import type { ChatStreamEvent } from './stream';

describe('NDJSON 스트림', () => {
  it('이벤트 하나를 한 줄로 만든다', () => {
    expect(encodeEvent({ type: 'delta', text: '안녕' })).toBe('{"type":"delta","text":"안녕"}\n');
  });

  it('조각난 줄을 모아서 이벤트로 돌려준다', () => {
    const events: ChatStreamEvent[] = [
      { type: 'meta', crisis: false },
      { type: 'delta', text: '줄\n바꿈도 괜찮아' },
      { type: 'done' },
    ];
    const wire = events.map(encodeEvent).join('');
    const parser = createEventParser();
    const out: ChatStreamEvent[] = [];
    for (let i = 0; i < wire.length; i += 7) out.push(...parser.feed(wire.slice(i, i + 7)));
    out.push(...parser.flush());
    expect(out).toEqual(events);
  });

  it('알 수 없는 줄은 건너뛴다', () => {
    const parser = createEventParser();
    expect(parser.feed('not json\n{"type":"done"}\n{"type":"weird"}\n')).toEqual([
      { type: 'done' },
    ]);
  });
});
