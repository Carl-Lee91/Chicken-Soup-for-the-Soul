import type {
  GenerateContentParameters,
  GenerateContentResponse,
  ThinkingLevel,
} from '@google/genai';

import { AiError, toAiError } from './aiError';
import type { AiAdapter, AiReplyRequest } from './types';

/** 테스트에서 가짜로 바꿔 끼울 수 있게 쓰는 부분만 좁힌 모양. */
export type GeminiClient = {
  models: {
    generateContentStream(
      params: GenerateContentParameters,
    ): Promise<AsyncIterable<GenerateContentResponse>>;
  };
};

type Options = {
  apiKey: string;
  /** 앞에서부터 시도한다. 붐비거나(5xx · 404) 한도에 걸리면(429) 다음 모델로. */
  models: readonly string[];
  client?: GeminiClient;
};

const BLOCK_FINISH = new Set(['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII', 'RECITATION']);
const RETRY_NEXT_MODEL = new Set(['rate-limit', 'unavailable']);
const MAX_OUTPUT_TOKENS = 2048;
// SDK enum 값(ThinkingLevel.LOW)과 같은 문자열. enum 을 쓰면 SDK 를 모듈 맨 위에서 불러와야 해서 문자열로 둔다.
const THINKING_LOW = 'LOW' as unknown as ThinkingLevel;

async function defaultClient(apiKey: string): Promise<GeminiClient> {
  // SDK 는 서버에서만, 실제로 부를 때 불러온다.
  const { GoogleGenAI } = await import('@google/genai');
  return new GoogleGenAI({ apiKey });
}

function blocked(chunk: GenerateContentResponse): boolean {
  const reason = chunk.promptFeedback?.blockReason;
  if (reason && reason !== 'BLOCKED_REASON_UNSPECIFIED') return true;
  const finish = chunk.candidates?.[0]?.finishReason;
  return finish !== undefined && BLOCK_FINISH.has(finish);
}

export function createGeminiAdapter({ apiKey, models, client }: Options): AiAdapter {
  return {
    async *streamReply({ system, turns, signal }: AiReplyRequest) {
      const ai = client ?? (await defaultClient(apiKey));
      const contents = turns.map((t) => ({
        role: t.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: t.text }],
      }));
      let lastError: AiError = new AiError('unavailable');

      for (const model of models) {
        let yielded = false;
        try {
          const stream = await ai.models.generateContentStream({
            model,
            contents,
            config: {
              systemInstruction: system,
              maxOutputTokens: MAX_OUTPUT_TOKENS,
              thinkingConfig: { thinkingLevel: THINKING_LOW },
              abortSignal: signal,
            },
          });
          for await (const chunk of stream) {
            if (blocked(chunk)) throw new AiError('blocked');
            const text = chunk.text;
            if (text) {
              yielded = true;
              yield text;
            }
          }
          return;
        } catch (error) {
          lastError = toAiError(error);
          if (yielded || !RETRY_NEXT_MODEL.has(lastError.code)) throw lastError;
        }
      }
      throw lastError;
    },
  };
}
