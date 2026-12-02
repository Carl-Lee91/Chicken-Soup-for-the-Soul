'use client';

import { useEffect, useRef, useState } from 'react';

import { MAX_TURNS } from '@/entities/conversation';
import { Notice } from '@/shared/ui';

import { turnLimitReached } from '../model/chatState';
import { errorCopy } from '../model/errorCopy';
import { useChat } from '../model/useChat';
import AnswerBlock from './AnswerBlock';
import Composer from './Composer';
import CrisisCard from './CrisisCard';
import SuggestionChip from './SuggestionChip';
import UserBubble from './UserBubble';

// 대화 화면 본문(Figma CHT-01 빈 대화 · CHT-02 대화 중 · CHT-03 오류 · SAF-01 위기 안내).
const SUGGESTIONS = ['취준이 길어져서 불안해요', '친구랑 크게 싸웠어요', '아무것도 하기 싫어요'];

export default function ChatPanel() {
  const { messages, status, error, send, retry, stop, reset } = useChat();
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const streaming = status === 'streaming';
  const limit = turnLimitReached(messages) && !streaming;

  // 새 글이 오면 맨 아래로. 사용자가 위로 올려 읽는 중이면 따라가지 않는다.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (el) stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  const onSend = () => {
    stickToBottom.current = true;
    if (send(draft)) setDraft('');
  };

  const copy = error ? errorCopy(error) : null;
  const lastIndex = messages.length - 1;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={scrollRef} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-content flex-col gap-5 px-gutter py-4">
          {messages.length === 0 ? (
            <section
              className="flex flex-col gap-4 pt-[min(120px,14dvh)]"
              aria-labelledby="chat-empty"
            >
              <h2 id="chat-empty" className="font-serif text-display text-fg-primary">
                무슨 일이 있었어요?
              </h2>
              <p className="text-body-2 text-fg-secondary">편하게 적어 주세요. 길어도 괜찮아요.</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <SuggestionChip key={s} text={s} onPick={setDraft} />
                ))}
              </div>
            </section>
          ) : (
            messages.map((m, i) =>
              m.role === 'user' ? (
                <UserBubble key={m.id} text={m.text} />
              ) : (
                <div key={m.id} className="flex flex-col gap-4">
                  {m.crisis && <CrisisCard />}
                  {(m.text || (streaming && i === lastIndex)) && (
                    <AnswerBlock text={m.text} streaming={streaming && i === lastIndex} />
                  )}
                </div>
              ),
            )
          )}
          {status === 'error' && copy && (
            <Notice
              tone="error"
              action={
                copy.action === 'retry' ? { label: '다시 보내기', onClick: retry } : undefined
              }
            >
              {copy.text}
            </Notice>
          )}
          {limit && (
            <Notice tone="info" action={{ label: '새 대화 시작하기', onClick: reset }}>
              {`한 대화에서 ${MAX_TURNS}번까지 이야기할 수 있어요. 새 대화를 시작해 주세요.`}
            </Notice>
          )}
        </div>
      </div>
      <Composer
        value={draft}
        onChange={setDraft}
        onSend={onSend}
        onStop={stop}
        streaming={streaming}
        disabled={limit}
      />
    </div>
  );
}
