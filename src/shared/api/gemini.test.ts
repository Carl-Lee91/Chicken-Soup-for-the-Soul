import { describe, expect, it, vi } from 'vitest';

import { AiError } from './aiError';
import { createGeminiAdapter } from './gemini';
import type { GeminiClient } from './gemini';

type Chunk = {
  text?: string;
  promptFeedback?: { blockReason?: string };
  candidates?: { finishReason?: string }[];
};

async function* chunks(...items: Chunk[]) {
  for (const item of items) yield item;
}
const fail = (status: number) => Object.assign(new Error(`HTTP ${status}`), { status });

function client(impl: (model: string) => Promise<AsyncIterable<Chunk>>) {
  const generateContentStream = vi.fn((params: { model: string }) => impl(params.model));
  return {
    client: { models: { generateContentStream } } as unknown as GeminiClient,
    generateContentStream,
  };
}

async function collect(iter: AsyncIterable<string>) {
  let out = '';
  for await (const t of iter) out += t;
  return out;
}

const request = {
  system: '시스템',
  turns: [
    { role: 'user' as const, text: '안녕' },
    { role: 'assistant' as const, text: '반가워' },
    { role: 'user' as const, text: '힘들어' },
  ],
};

describe('createGeminiAdapter', () => {
  it('글 조각을 차례로 흘려보내고, 역할을 Gemini 형식(user/model)으로 바꾼다', async () => {
    const { client: c, generateContentStream } = client(async () =>
      chunks({ text: '들었어. ' }, { text: '괜찮아.' }),
    );
    const adapter = createGeminiAdapter({ apiKey: 'k', models: ['m1'], client: c });

    expect(await collect(adapter.streamReply(request))).toBe('들었어. 괜찮아.');
    const params = generateContentStream.mock.calls[0][0] as unknown as {
      model: string;
      contents: { role: string; parts: { text: string }[] }[];
      config: { systemInstruction: string };
    };
    expect(params.model).toBe('m1');
    expect(params.config.systemInstruction).toBe('시스템');
    expect(params.contents.map((c) => c.role)).toEqual(['user', 'model', 'user']);
    expect(params.contents[2].parts[0].text).toBe('힘들어');
  });

  it('첫 모델이 붐비면(503 · 429 · 404) 다음 모델로 넘어간다', async () => {
    const { client: c, generateContentStream } = client(async (model) => {
      if (model === 'busy') throw fail(503);
      if (model === 'limited') throw fail(429);
      return chunks({ text: 'ok' });
    });
    const adapter = createGeminiAdapter({
      apiKey: 'k',
      models: ['busy', 'limited', 'good'],
      client: c,
    });

    expect(await collect(adapter.streamReply(request))).toBe('ok');
    expect(
      generateContentStream.mock.calls.map((call) => (call[0] as { model: string }).model),
    ).toEqual(['busy', 'limited', 'good']);
  });

  it('모든 모델이 실패하면 마지막 오류 종류로 알린다', async () => {
    const { client: c } = client(async () => {
      throw fail(429);
    });
    const adapter = createGeminiAdapter({ apiKey: 'k', models: ['a', 'b'], client: c });

    await expect(collect(adapter.streamReply(request))).rejects.toMatchObject({
      code: 'rate-limit',
    });
  });

  it('키 문제(401)는 다른 모델로 넘기지 않는다', async () => {
    const { client: c, generateContentStream } = client(async () => {
      throw fail(401);
    });
    const adapter = createGeminiAdapter({ apiKey: 'k', models: ['a', 'b'], client: c });

    await expect(collect(adapter.streamReply(request))).rejects.toMatchObject({
      code: 'not-configured',
    });
    expect(generateContentStream).toHaveBeenCalledTimes(1);
  });

  it('안전 필터가 막으면 blocked 로 알린다', async () => {
    const { client: c } = client(async () => chunks({ promptFeedback: { blockReason: 'SAFETY' } }));
    const adapter = createGeminiAdapter({ apiKey: 'k', models: ['a'], client: c });

    await expect(collect(adapter.streamReply(request))).rejects.toBeInstanceOf(AiError);
    await expect(collect(adapter.streamReply(request))).rejects.toMatchObject({ code: 'blocked' });
  });

  it('답을 쓰다가 안전 필터로 멈추면 blocked 로 알린다', async () => {
    const { client: c } = client(async () =>
      chunks({ text: '그건' }, { candidates: [{ finishReason: 'SAFETY' }] }),
    );
    const adapter = createGeminiAdapter({ apiKey: 'k', models: ['a', 'b'], client: c });
    const seen: string[] = [];

    await expect(
      (async () => {
        for await (const t of adapter.streamReply(request)) seen.push(t);
      })(),
    ).rejects.toMatchObject({ code: 'blocked' });
    expect(seen).toEqual(['그건']);
  });
});
