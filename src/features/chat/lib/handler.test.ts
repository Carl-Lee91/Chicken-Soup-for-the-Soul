import { describe, expect, it, vi } from 'vitest';

import { MAX_INPUT_LENGTH, MAX_TURNS } from '@/entities/conversation';
import { AiError } from '@/shared/api';
import type { AiAdapter, AiReplyRequest } from '@/shared/api';

import { CRISIS_FALLBACK_REPLY, createChatHandler } from './handler';
import { createEventParser } from './stream';
import type { ChatStreamEvent } from './stream';

function adapter(pieces: string[] | (() => never)) {
  const calls: AiReplyRequest[] = [];
  const a: AiAdapter = {
    async *streamReply(req) {
      calls.push(req);
      if (typeof pieces === 'function') pieces();
      else for (const p of pieces) yield p;
    },
  };
  return { adapter: a, calls };
}

function handlerWith(a: AiAdapter, status: 'ready' | 'missing' = 'ready') {
  return createChatHandler({
    getAiConfig: () =>
      status === 'ready'
        ? { status: 'ready', apiKey: 'k' }
        : { status: 'missing', missing: ['GEMINI_API_KEY'] },
    createAdapter: () => a,
  });
}

const post = (body: unknown) =>
  new Request('http://localhost/api/chat', { method: 'POST', body: JSON.stringify(body) });

async function events(res: Response): Promise<ChatStreamEvent[]> {
  const parser = createEventParser();
  const text = await res.text();
  return [...parser.feed(text), ...parser.flush()];
}

const ask = (text: string) => ({ messages: [{ role: 'user', text }] });

describe('createChatHandler', () => {
  it('위기 여부를 먼저 보내고, 답을 조각으로 흘려보낸 뒤 끝을 알린다', async () => {
    const { adapter: a, calls } = adapter(['들었어. ', '괜찮아.']);
    const res = await handlerWith(a)(post(ask('취준이 힘들어요')));

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/x-ndjson');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await events(res)).toEqual([
      { type: 'meta', crisis: false },
      { type: 'delta', text: '들었어. ' },
      { type: 'delta', text: '괜찮아.' },
      { type: 'done' },
    ]);
    expect(calls[0].system).toContain('반말');
    expect(calls[0].turns).toEqual([{ role: 'user', text: '취준이 힘들어요' }]);
  });

  it('보내기 전에 개인정보를 가린다', async () => {
    const { adapter: a, calls } = adapter(['응']);
    await (await handlerWith(a)(post(ask('제 번호는 010-1234-5678 이에요')))).text();
    expect(calls[0].turns[0].text).toBe('제 번호는 [가림] 이에요');
  });

  it('키워드로 위기를 알아채면 처음부터 위기로 알린다', async () => {
    const { adapter: a } = adapter(['말해 줘서 고마워요.']);
    const out = await events(await handlerWith(a)(post(ask('요즘은 그냥 다 끝내고 싶어요'))));
    expect(out[0]).toEqual({ type: 'meta', crisis: true });
  });

  it('모델이 [[SAFETY]] 를 붙이면 위기로 알리고 표시는 지운다', async () => {
    const { adapter: a } = adapter(['[[SAFETY]]\n', '고마워요.']);
    const out = await events(await handlerWith(a)(post(ask('그냥 다 의미 없어요'))));
    expect(out).toEqual([
      { type: 'meta', crisis: false },
      { type: 'meta', crisis: true },
      { type: 'delta', text: '고마워요.' },
      { type: 'done' },
    ]);
  });

  it('위기인데 안전 필터가 답을 막으면 정해 둔 안내 글을 보낸다', async () => {
    const { adapter: a } = adapter(() => {
      throw new AiError('blocked');
    });
    const out = await events(await handlerWith(a)(post(ask('죽고 싶어'))));
    expect(out).toEqual([
      { type: 'meta', crisis: true },
      { type: 'delta', text: CRISIS_FALLBACK_REPLY },
      { type: 'done' },
    ]);
  });

  it('제공사 오류는 오류 종류로 알린다', async () => {
    const { adapter: a } = adapter(() => {
      throw new AiError('rate-limit');
    });
    const out = await events(await handlerWith(a)(post(ask('안녕'))));
    expect(out).toEqual([
      { type: 'meta', crisis: false },
      { type: 'error', code: 'rate-limit' },
    ]);
  });

  it('키가 없으면 설정 누락으로 알리되, 위기 카드는 그대로 띄운다', async () => {
    const createAdapter = vi.fn();
    const handler = createChatHandler({
      getAiConfig: () => ({ status: 'missing', missing: ['GEMINI_API_KEY'] }),
      createAdapter,
    });
    const out = await events(await handler(post(ask('죽고 싶어'))));
    expect(out).toEqual([
      { type: 'meta', crisis: true },
      { type: 'error', code: 'not-configured' },
    ]);
    expect(createAdapter).not.toHaveBeenCalled();
  });

  it('화면이 연결을 끊으면 AI 호출도 멈추고, 오류로 남기지 않는다', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let sawAbort = false;
    const a: AiAdapter = {
      async *streamReply({ signal }) {
        yield '첫 조각';
        await new Promise<void>((resolve) => {
          signal?.addEventListener('abort', () => resolve());
          setTimeout(resolve, 200);
        });
        sawAbort = Boolean(signal?.aborted);
        if (sawAbort) throw new DOMException('aborted', 'AbortError');
        yield '보내지 않는 조각';
      },
    };
    const res = await handlerWith(a)(post(ask('안녕')));
    const reader = res.body!.getReader();
    await reader.read();
    await reader.cancel();
    await new Promise((r) => setTimeout(r, 50));
    expect(sawAbort).toBe(true);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  describe('요청 검증(서버에서도 한다)', () => {
    const turns = (n: number) =>
      Array.from({ length: n * 2 - 1 }, (_, i) => ({
        role: i % 2 === 0 ? 'user' : 'assistant',
        text: `말 ${i}`,
      }));

    it.each([
      ['형식이 틀림', { foo: 1 }],
      ['빈 대화', { messages: [] }],
      ['마지막이 사용자 말이 아님', { messages: [{ role: 'assistant', text: '안녕' }] }],
      ['빈 글', ask('   ')],
      ['너무 긴 글', ask('가'.repeat(MAX_INPUT_LENGTH + 1))],
      [`${MAX_TURNS}번 넘게 주고받음`, { messages: turns(MAX_TURNS + 1) }],
    ])('%s → 400', async (_, body) => {
      const { adapter: a, calls } = adapter(['x']);
      const res = await handlerWith(a)(post(body));
      expect(res.status).toBe(400);
      expect(calls).toHaveLength(0);
    });

    it(`${MAX_TURNS}번째까지는 받는다`, async () => {
      const { adapter: a } = adapter(['x']);
      const res = await handlerWith(a)(post({ messages: turns(MAX_TURNS) }));
      expect(res.status).toBe(200);
    });
  });
});
