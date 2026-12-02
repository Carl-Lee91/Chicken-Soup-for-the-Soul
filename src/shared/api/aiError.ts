// AI 제공사 오류를 앱 오류 종류로 바꾼다. 화면은 이 종류로 「다음에 무엇을 하면 되는지」를 고른다.

export type AiErrorCode =
  | 'rate-limit' // 무료 한도 초과(429)
  | 'blocked' // 안전 필터 차단
  | 'network' // 연결 끊김
  | 'not-configured' // 키 없음 · 틀림
  | 'unavailable' // 모델이 붐비거나 없음(5xx · 404)
  | 'aborted' // 사용자가 멈춤
  | 'unknown';

export class AiError extends Error {
  readonly code: AiErrorCode;

  constructor(code: AiErrorCode, options?: { cause?: unknown }) {
    super(code, options);
    this.name = 'AiError';
    this.code = code;
  }
}

const statusOf = (error: unknown): number | undefined => {
  const status = (error as { status?: unknown } | null)?.status;
  return typeof status === 'number' ? status : undefined;
};

const isAbort = (error: unknown) => (error as { name?: unknown } | null)?.name === 'AbortError';

export function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  if (isAbort(error)) return new AiError('aborted', { cause: error });

  const status = statusOf(error);
  if (status !== undefined) {
    const message = error instanceof Error ? error.message : '';
    if (status === 429) return new AiError('rate-limit', { cause: error });
    if (status === 401 || status === 403) return new AiError('not-configured', { cause: error });
    if (status === 400 && /api key/i.test(message))
      return new AiError('not-configured', { cause: error });
    if (status === 404 || status >= 500) return new AiError('unavailable', { cause: error });
    return new AiError('unknown', { cause: error });
  }
  if (error instanceof TypeError) return new AiError('network', { cause: error });
  return new AiError('unknown', { cause: error });
}
