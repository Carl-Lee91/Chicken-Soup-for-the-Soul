import { z } from 'zod';

// 서버 전용 환경변수. 브라우저 번들에 넣지 않는다(NEXT_PUBLIC_ 금지). 목록은 .env.example 과 같게 유지한다.
const serverEnvSchema = z.object({
  GEMINI_API_KEY: z.string().trim().min(1).optional().catch(undefined),
  // e2e 에서만 가짜 AI 를 쓴다(실제 API 를 부르지 않는다). Vercel 에서는 무시한다.
  E2E_FAKE_AI: z.string().optional().catch(undefined),
  VERCEL: z.string().optional().catch(undefined),
});

type EnvSource = Record<string, string | undefined>;

export type AiConfig =
  | { status: 'ready'; apiKey: string }
  | { status: 'fake' }
  | { status: 'missing'; missing: ['GEMINI_API_KEY'] };

/** AI 제공사 설정. 키가 없으면 무엇이 빠졌는지 돌려준다 — 화면은 이 값으로 「설정이 필요해요」를 그린다. */
export function readAiConfig(source: EnvSource): AiConfig {
  const env = serverEnvSchema.parse(source);
  if (env.E2E_FAKE_AI === '1' && !env.VERCEL) return { status: 'fake' };
  if (!env.GEMINI_API_KEY) return { status: 'missing', missing: ['GEMINI_API_KEY'] };
  return { status: 'ready', apiKey: env.GEMINI_API_KEY };
}
