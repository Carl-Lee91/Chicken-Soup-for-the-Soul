import { z } from 'zod';

import {
  MAX_INPUT_LENGTH,
  MAX_REPLY_LENGTH,
  MAX_TURNS,
  countTurns,
  inputLength,
} from '@/entities/conversation';
import { detectCrisis, maskPersonalInfo } from '@/entities/safety';
import { toAiError } from '@/shared/api';
import type { AiAdapter, AiTurn } from '@/shared/api';

import { createSafetyMarkerFilter } from './safetyMarker';
import { encodeEvent } from './stream';
import type { ChatStreamEvent } from './stream';
import { SYSTEM_PROMPT } from './systemPrompt';

type AiConfigLike =
  | { status: 'ready'; apiKey: string }
  | { status: 'fake' }
  | { status: 'missing'; missing: string[] };

type Deps = {
  getAiConfig: () => AiConfigLike;
  createAdapter: (config: Exclude<AiConfigLike, { status: 'missing' }>) => AiAdapter;
};

// 위기인데 안전 필터가 답을 막았을 때 보내는 글. 늘 차분한 존댓말(PLAN 6.1).
export const CRISIS_FALLBACK_REPLY =
  '말해 줘서 고마워요. 그 마음을 혼자 들고 있기엔 너무 무거웠을 것 같아요.\n\n지금은 어떤 이야기보다 곁에서 들어 줄 사람이 더 필요해요. 위 번호로 전화하면 24시간 누군가 받아요. 괜찮다면, 지금 곁에 누가 있는지 알려 줄래요?';

const turnSchema = z.discriminatedUnion('role', [
  z.object({
    role: z.literal('user'),
    text: z
      .string()
      .trim()
      .min(1)
      .refine((t) => inputLength(t) <= MAX_INPUT_LENGTH),
  }),
  z.object({ role: z.literal('assistant'), text: z.string().max(MAX_REPLY_LENGTH) }),
]);

const bodySchema = z.object({
  messages: z
    .array(turnSchema)
    .min(1)
    .refine((m) => m.at(-1)?.role === 'user', '마지막은 사용자 말이어야 한다')
    .refine((m) => countTurns(m) <= MAX_TURNS, `${MAX_TURNS}번까지 주고받는다`),
});

const badRequest = () =>
  Response.json(
    { error: 'invalid-request' },
    { status: 400, headers: { 'Cache-Control': 'no-store' } },
  );

export function createChatHandler({ getAiConfig, createAdapter }: Deps) {
  return async function handleChatRequest(request: Request): Promise<Response> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return badRequest();
    }
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) return badRequest();

    const messages = parsed.data.messages;
    const last = messages[messages.length - 1];
    const keywordCrisis = detectCrisis(last.text);
    // 🔴 제공사에 보내기 전에 개인정보를 가린다(PLAN 8절). 원문은 로그에도 남기지 않는다.
    const turns: AiTurn[] = messages
      .filter((m) => m.role === 'user' || m.text.trim())
      .map((m) => ({ role: m.role, text: m.role === 'user' ? maskPersonalInfo(m.text) : m.text }));

    const config = getAiConfig();
    const encoder = new TextEncoder();
    // 화면이 멈추거나(연결을 끊거나) 요청이 끊기면 AI 호출도 멈춘다.
    const abort = new AbortController();
    request.signal.addEventListener('abort', () => abort.abort(), { once: true });

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: ChatStreamEvent) => {
          if (!abort.signal.aborted) controller.enqueue(encoder.encode(encodeEvent(event)));
        };
        const close = () => {
          try {
            controller.close();
          } catch {
            // 이미 닫혔다(화면이 끊음)
          }
        };
        send({ type: 'meta', crisis: keywordCrisis });

        if (config.status === 'missing') {
          send({ type: 'error', code: 'not-configured' });
          close();
          return;
        }

        const filter = createSafetyMarkerFilter();
        let crisis = keywordCrisis;
        try {
          const adapter = createAdapter(config);
          for await (const piece of adapter.streamReply({
            system: SYSTEM_PROMPT,
            turns,
            signal: abort.signal,
          })) {
            if (abort.signal.aborted) break;
            const out = filter.push(piece);
            if (out.crisis && !crisis) {
              crisis = true;
              send({ type: 'meta', crisis: true });
            }
            if (out.text) send({ type: 'delta', text: out.text });
          }
          const rest = filter.flush().text;
          if (rest) send({ type: 'delta', text: rest });
          send({ type: 'done' });
        } catch (error) {
          const { code } = toAiError(error);
          if (abort.signal.aborted || code === 'aborted') {
            // 화면이 멈췄다 — 더 보낼 것이 없다.
          } else if (code === 'blocked' && crisis) {
            send({ type: 'delta', text: CRISIS_FALLBACK_REPLY });
            send({ type: 'done' });
          } else {
            console.error(`[chat] AI 오류: ${code} (turns=${countTurns(turns)})`);
            send({ type: 'error', code });
          }
        }
        close();
      },
      cancel() {
        abort.abort();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Accel-Buffering': 'no',
      },
    });
  };
}
