import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cx } from '@/shared/lib';

import Icon from './Icon';
import type { IconName } from './Icon';

// Figma Button — 알약, 높이 52. Ink 는 한 화면에 하나(가장 강한 행동).
export type ButtonVariant = 'primary' | 'ink' | 'ghost' | 'danger';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-brand-primary text-brand-on-primary active:bg-brand-primary-pressed',
  ink: 'bg-ink-default text-ink-on-ink active:bg-ink-pressed',
  ghost: 'border border-line-strong text-fg-primary active:bg-surface-subtle',
  danger: 'bg-danger-default text-danger-on-default',
};

export function buttonClass(variant: ButtonVariant, className?: string) {
  return cx(
    'inline-flex h-13 items-center justify-center gap-2 rounded-full px-6 text-label transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus',
    'disabled:pointer-events-none disabled:opacity-40',
    VARIANT[variant],
    className,
  );
}

type Common = { variant?: ButtonVariant; icon?: IconName; className?: string; children: ReactNode };

export default function Button({
  variant = 'primary',
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass(variant, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

/** 안쪽 주소는 Next Link, tel: · https: 는 a. */
export function ButtonLink({
  href,
  variant = 'primary',
  icon,
  className,
  children,
}: Common & { href: string }) {
  const content = (
    <>
      {icon && <Icon name={icon} />}
      {children}
    </>
  );
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={buttonClass(variant, className)}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={buttonClass(variant, className)}>
      {content}
    </a>
  );
}
