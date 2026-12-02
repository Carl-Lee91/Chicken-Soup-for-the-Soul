'use client';

import { useId } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';

import { MAX_INPUT_LENGTH, inputLength, validateInput } from '@/entities/conversation';
import { cx } from '@/shared/lib';
import { IconButton } from '@/shared/ui';

// Figma Composer — 화면 아래 입력창. 키보드 위에 붙는다. 글자 16px(iOS 확대 방지).
type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  streaming: boolean;
  disabled?: boolean;
};

const fmt = (n: number) => n.toLocaleString('ko-KR');

export default function Composer({ value, onChange, onSend, onStop, streaming, disabled }: Props) {
  const countId = useId();
  const length = inputLength(value);
  const over = length > MAX_INPUT_LENGTH;
  const canSend = !disabled && !streaming && validateInput(value).ok;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (canSend) onSend();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit();
  };

  return (
    <div className="shrink-0 border-t border-line-default bg-surface-canvas pb-safe">
      <form onSubmit={submit} className="mx-auto w-full max-w-content px-gutter pt-3 pb-3">
        <div className="flex items-end gap-2">
          <textarea
            aria-label="고민 입력"
            aria-describedby={countId}
            rows={1}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="고민을 적어 주세요"
            className={cx(
              '[field-sizing:content] max-h-40 min-h-11 flex-1 resize-none rounded-xl border bg-surface-base px-5 py-3 text-body-1 text-fg-primary',
              'placeholder:text-fg-tertiary focus:border-line-focus focus:outline-1 focus:outline-line-focus',
              'disabled:opacity-40',
              over ? 'border-danger-default' : 'border-line-strong',
            )}
          />
          {streaming ? (
            <IconButton icon="stop" label="답변 멈추기" variant="ink" onClick={onStop} />
          ) : (
            <IconButton
              icon="send"
              label="보내기"
              variant="ink"
              type="submit"
              disabled={!canSend}
            />
          )}
        </div>
        <p
          id={countId}
          className={cx(
            'mt-2 text-right text-caption',
            over ? 'text-danger-fg' : 'text-fg-tertiary',
          )}
        >
          {fmt(length)} / {fmt(MAX_INPUT_LENGTH)}
          {over && <span className="sr-only"> — 글자 수를 넘었어요. 줄여 주세요.</span>}
        </p>
      </form>
    </div>
  );
}
