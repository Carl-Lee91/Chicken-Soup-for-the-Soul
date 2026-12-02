import Link from 'next/link';
import type { ButtonHTMLAttributes } from 'react';

import { cx } from '@/shared/lib';

import Icon from './Icon';
import type { IconName } from './Icon';

// Figma IconButton — 44×44 원형. 아이콘만 있으니 label(aria-label)이 꼭 필요하다.
export type IconButtonVariant = 'ink' | 'ghost' | 'plain';

const VARIANT: Record<IconButtonVariant, string> = {
  ink: 'bg-ink-default text-ink-on-ink active:bg-ink-pressed',
  ghost: 'border border-line-default bg-surface-base text-fg-primary',
  plain: 'text-fg-primary active:bg-surface-subtle',
};

const iconButtonClass = (variant: IconButtonVariant, className?: string) =>
  cx(
    'inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus',
    'disabled:pointer-events-none disabled:opacity-40',
    VARIANT[variant],
    className,
  );

type Common = { icon: IconName; label: string; variant?: IconButtonVariant; className?: string };

export default function IconButton({
  icon,
  label,
  variant = 'plain',
  className,
  type = 'button',
  ...rest
}: Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>) {
  return (
    <button
      type={type}
      aria-label={label}
      className={iconButtonClass(variant, className)}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}

export function IconLink({
  href,
  icon,
  label,
  variant = 'plain',
  className,
}: Common & { href: string }) {
  return (
    <Link href={href} aria-label={label} className={iconButtonClass(variant, className)}>
      <Icon name={icon} />
    </Link>
  );
}
