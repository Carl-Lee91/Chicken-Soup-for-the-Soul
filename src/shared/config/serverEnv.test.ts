import { describe, expect, it } from 'vitest';

import { readAiConfig } from './serverEnv';

describe('readAiConfig', () => {
  it('GEMINI_API_KEY 가 있으면 준비 상태와 키를 돌려준다', () => {
    expect(readAiConfig({ GEMINI_API_KEY: 'test-key' })).toEqual({
      status: 'ready',
      apiKey: 'test-key',
    });
  });

  it('앞뒤 공백은 지운다', () => {
    expect(readAiConfig({ GEMINI_API_KEY: '  test-key \n' })).toEqual({
      status: 'ready',
      apiKey: 'test-key',
    });
  });

  it('없거나 비어 있으면 무엇이 빠졌는지 알려 준다', () => {
    const missing = { status: 'missing', missing: ['GEMINI_API_KEY'] };
    expect(readAiConfig({})).toEqual(missing);
    expect(readAiConfig({ GEMINI_API_KEY: '' })).toEqual(missing);
    expect(readAiConfig({ GEMINI_API_KEY: '   ' })).toEqual(missing);
  });

  it('E2E_FAKE_AI=1 이면 가짜 모드다(e2e 전용)', () => {
    expect(readAiConfig({ E2E_FAKE_AI: '1' })).toEqual({ status: 'fake' });
    expect(readAiConfig({ E2E_FAKE_AI: '1', GEMINI_API_KEY: 'k' })).toEqual({ status: 'fake' });
  });

  it('Vercel 에서는 가짜 모드를 무시한다', () => {
    expect(readAiConfig({ E2E_FAKE_AI: '1', VERCEL: '1', GEMINI_API_KEY: 'k' })).toEqual({
      status: 'ready',
      apiKey: 'k',
    });
  });
});
