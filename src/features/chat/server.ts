import 'server-only';

import { createFakeAdapter, createGeminiAdapter } from '@/shared/api/server';
import { AI_MODELS, getAiConfig } from '@/shared/config/server';

import { createChatHandler } from './lib/handler';

/** POST /api/chat — 대화 한 번(검증 → 개인정보 가리기 → 위기 판단 → AI 호출 → NDJSON 스트리밍). */
export const handleChatRequest = createChatHandler({
  getAiConfig,
  createAdapter: (config) =>
    config.status === 'fake'
      ? createFakeAdapter()
      : createGeminiAdapter({ apiKey: config.apiKey, models: AI_MODELS }),
});
