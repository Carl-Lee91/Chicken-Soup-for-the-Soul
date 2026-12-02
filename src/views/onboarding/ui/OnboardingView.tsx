import Link from 'next/link';

import { CRISIS_CONTACTS } from '@/entities/safety';
import { APP, routes } from '@/shared/config';
import { ButtonLink } from '@/shared/ui';

// Figma ONB-01 시작 — 가입 없이 바로. 이용 안내와 109 안내를 먼저 보여 준다.
const NOTES = [
  '전문 상담이나 치료를 대신하지 않아요.',
  '대화는 저장하지 않아요. 창을 닫으면 사라져요.',
  '답은 AI(Google Gemini)가 써요. 입력한 내용은 Google 이 서비스 개선에 쓰고 사람이 읽을 수 있어요. 이름 · 연락처 같은 개인정보는 적지 마세요.',
];

export default function OnboardingView() {
  const hotline = CRISIS_CONTACTS[0];
  return (
    <main className="flex min-h-dvh flex-col pt-safe pb-safe">
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col gap-4 px-gutter pt-18 pb-8">
        <p className="text-label text-accent-default">{APP.name}</p>
        <h1 className="font-serif text-display text-fg-primary">
          털어놓으면,
          <br />한 그릇 끓여 드릴게요.
        </h1>
        <p className="text-body-1 text-fg-secondary">
          힘든 일을 적어 주시면, 심리학과 철학으로 그 일을 다시 볼 수 있게 도와드려요. 조금 맵지만
          속은 풀릴 거예요.
        </p>
        <div className="flex-1" />
        <section
          aria-labelledby="before-start"
          className="flex flex-col gap-2.5 rounded-lg border border-line-default bg-surface-base p-4"
        >
          <h2 id="before-start" className="text-label text-fg-primary">
            시작하기 전에
          </h2>
          <ul className="flex flex-col gap-2.5 text-body-2 text-fg-secondary">
            {NOTES.map((note) => (
              <li key={note}>· {note}</li>
            ))}
          </ul>
        </section>
        <p className="text-caption text-danger-fg">
          지금 위험하다고 느껴지면{' '}
          <a href={hotline.tel} className="underline underline-offset-2">
            {hotline.number}({hotline.name})
          </a>
          에 바로 전화하세요.
        </p>
        <ButtonLink href={routes.chat} variant="ink" className="w-full">
          이야기 시작하기
        </ButtonLink>
        <Link
          href={routes.about}
          className="flex min-h-11 items-center justify-center text-label text-fg-secondary underline underline-offset-4"
        >
          서비스 안내
        </Link>
      </div>
    </main>
  );
}
