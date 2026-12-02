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
});
