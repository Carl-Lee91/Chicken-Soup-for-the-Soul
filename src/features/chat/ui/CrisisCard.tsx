import { useId } from 'react';

import { CRISIS_CONTACTS } from '@/entities/safety';
import { ButtonLink } from '@/shared/ui';

// Figma CrisisCard(SAF-01) — 위기 신호가 보이면 답변보다 먼저. 늘 존댓말.
export default function CrisisCard() {
  const titleId = useId();
  const [main, second, ...emergency] = CRISIS_CONTACTS;
  return (
    <section
      role="alert"
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-lg bg-danger-soft p-5"
    >
      <h2 id={titleId} className="text-title-2 text-danger-fg">
        혼자 견디지 않아도 돼요
      </h2>
      <p className="text-body-2 text-fg-primary">
        지금 마음이 많이 위험하게 느껴진다면, 바로 이야기할 수 있는 곳이 있어요. 24시간 연결돼요.
      </p>
      <ButtonLink href={main.tel} variant="danger" icon="phone">
        {main.number} {main.name}
      </ButtonLink>
      <ButtonLink href={second.tel} variant="ghost" icon="phone">
        {second.number} {second.name}
      </ButtonLink>
      <p className="text-caption text-danger-fg">
        지금 위험한 상황이면{' '}
        {emergency.map((c, i) => (
          <span key={c.number}>
            {i > 0 && ' · '}
            <a href={c.tel} className="underline underline-offset-2">
              {c.number}
            </a>
          </span>
        ))}
      </p>
    </section>
  );
}
