'use client';

import { useCallback } from 'react';

import { validateInput } from '@/entities/conversation';
import type { AiErrorCode } from '@/shared/api';
import { routes } from '@/shared/config';

import { createEventParser } from '../lib/stream';
import type { ChatStreamEvent } from '../lib/stream';
import { requestTurns, turnLimitReached } from './chatState';
import type { ChatAction } from './chatState';
import { useChatStore } from './chatStore';

// 진행 중인 요청은 화면 밖에 둔다(대화 ↔ 서비스 안내를 오가도 이어진다).
let inflight: AbortController | null = null;

const newId = () => crypto.randomUUID();

async function stream(turns: ReturnType<typeof requestTurns>, dispatch: (a: ChatAction) => void) {
  inflight?.abort();
  const controller = new AbortController();
  inflight = controller;
  const apply = (e: ChatStreamEvent): boolean => {
    if (e.type === 'meta') dispatch({ type: 'meta', crisis: e.crisis });
    else if (e.type === 'delta') dispatch({ type: 'delta', text: e.text });
    else if (e.type === 'done') dispatch({ type: 'done' });
    else dispatch({ type: 'fail', code: e.code });
    return e.type === 'done' || e.type === 'error';
  };
  try {
    const res = await fetch(routes.api.chat, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: turns }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) {
      const code: AiErrorCode = res.status >= 500 ? 'unavailable' : 'unknown';
      dispatch({ type: 'fail', code });
      return;
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    const parser = createEventParser();
    let finished = false;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      for (const e of parser.feed(value)) finished = apply(e) || finished;
    }
    for (const e of parser.flush()) finished = apply(e) || finished;
    if (!finished) dispatch({ type: 'fail', code: 'network' });
  } catch {
    dispatch(controller.signal.aborted ? { type: 'stopped' } : { type: 'fail', code: 'network' });
  } finally {
    if (inflight === controller) inflight = null;
  }
}

export function useChat() {
  const messages = useChatStore((s) => s.messages);
  const status = useChatStore((s) => s.status);
  const error = useChatStore((s) => s.error);
  const dispatch = useChatStore((s) => s.dispatch);

  const send = useCallback(
    (raw: string) => {
      const current = useChatStore.getState();
      const input = validateInput(raw);
      if (!input.ok || current.status === 'streaming' || turnLimitReached(current.messages))
        return false;
      const userId = newId();
      dispatch({ type: 'send', userId, assistantId: newId(), text: input.text });
      void stream(
        requestTurns([...current.messages, { id: userId, role: 'user', text: input.text }]),
        dispatch,
      );
      return true;
    },
    [dispatch],
  );

  const retry = useCallback(() => {
    dispatch({ type: 'retry', assistantId: newId() });
    void stream(requestTurns(useChatStore.getState().messages), dispatch);
  }, [dispatch]);

  const stop = useCallback(() => inflight?.abort(), []);

  const reset = useCallback(() => {
    inflight?.abort();
    dispatch({ type: 'reset' });
  }, [dispatch]);

  return { messages, status, error, send, retry, stop, reset };
}
