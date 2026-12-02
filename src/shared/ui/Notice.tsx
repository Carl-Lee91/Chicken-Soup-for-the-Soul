import { cx } from '@/shared/lib';

import Icon from './Icon';

// Figma Notice — 안내(Info · role=status) · 오류(Error · role=alert). 오류는 다음에 할 일을 말한다.
type Props = {
  tone: 'info' | 'error';
  children: string;
  action?: { label: string; onClick: () => void };
  className?: string;
};

export default function Notice({ tone, children, action, className }: Props) {
  const error = tone === 'error';
  return (
    <div
      role={error ? 'alert' : 'status'}
      className={cx(
        'flex items-start gap-3 rounded-lg p-4',
        error
          ? 'bg-danger-soft text-danger-fg'
          : 'border border-line-default bg-surface-base text-fg-secondary',
        className,
      )}
    >
      <Icon
        name="info"
        className={cx('shrink-0', error ? 'text-danger-fg' : 'text-accent-default')}
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <p className="text-body-2">{children}</p>
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className={cx(
              'min-h-11 text-label underline underline-offset-4',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus',
              error ? 'text-danger-fg' : 'text-accent-default',
            )}
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}
