import { describe, expect, it } from 'vitest';

import { AiError, toAiError } from './aiError';

const withStatus = (status: number, message = 'x') => Object.assign(new Error(message), { status });

describe('toAiError', () => {
  it.each([
    [429, 'rate-limit'],
    [500, 'unavailable'],
    [503, 'unavailable'],
    [504, 'unavailable'],
    [404, 'unavailable'],
    [401, 'not-configured'],
    [403, 'not-configured'],
  ] as const)('HTTP %i → %s', (status, code) => {
    expect(toAiError(withStatus(status)).code).toBe(code);
  });

  it('키가 틀린 400 은 설정 문제로 본다', () => {
    expect(toAiError(withStatus(400, 'API key not valid. Please pass a valid API key.')).code).toBe(
      'not-configured',
    );
  });

  it('fetch 실패는 네트워크 오류다', () => {
    expect(toAiError(new TypeError('fetch failed')).code).toBe('network');
  });

  it('중단은 aborted 다', () => {
    expect(toAiError(new DOMException('The operation was aborted.', 'AbortError')).code).toBe(
      'aborted',
    );
  });

  it('이미 AiError 면 그대로 둔다', () => {
    const e = new AiError('blocked');
    expect(toAiError(e)).toBe(e);
  });

  it('모르는 오류는 unknown 이다', () => {
    expect(toAiError('???').code).toBe('unknown');
  });
});
