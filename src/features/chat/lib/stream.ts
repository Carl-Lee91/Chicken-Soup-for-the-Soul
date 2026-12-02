import type { AiErrorCode } from '@/shared/api';

// 서버 → 화면 대화 스트림. 한 줄에 이벤트 하나(NDJSON).
export type ChatStreamEvent =
  | { type: 'meta'; crisis: boolean }
  | { type: 'delta'; text: string }
  | { type: 'done' }
  | { type: 'error'; code: AiErrorCode };

export function encodeEvent(event: ChatStreamEvent): string {
  return `${JSON.stringify(event)}\n`;
}

function parseLine(line: string): ChatStreamEvent | null {
  if (!line.trim()) return null;
  try {
    const e = JSON.parse(line) as Partial<ChatStreamEvent> & { type?: unknown };
    if (e.type === 'meta' && typeof e.crisis === 'boolean')
      return { type: 'meta', crisis: e.crisis };
    if (e.type === 'delta' && typeof e.text === 'string') return { type: 'delta', text: e.text };
    if (e.type === 'done') return { type: 'done' };
    if (e.type === 'error' && typeof e.code === 'string') return { type: 'error', code: e.code };
    return null;
  } catch {
    return null;
  }
}

/** 조각난 글을 받아 완성된 줄만 이벤트로 돌려준다. */
export function createEventParser() {
  let buffer = '';
  const take = (lines: string[]) =>
    lines.map(parseLine).filter((e): e is ChatStreamEvent => e !== null);
  return {
    feed(chunk: string): ChatStreamEvent[] {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      return take(lines);
    },
    flush(): ChatStreamEvent[] {
      const rest = buffer;
      buffer = '';
      return take([rest]);
    },
  };
}
