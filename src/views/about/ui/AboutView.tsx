import { CRISIS_CONTACTS } from '@/entities/safety';
import { routes } from '@/shared/config';
import { TopBar } from '@/shared/ui';

// Figma INF-01 서비스 안내 — 무엇을 하나요 · 할 수 없는 것 · 대화와 개인정보 · 도움받을 곳.
const SECTIONS = [
  {
    title: '무엇을 하나요',
    body: '힘든 일을 털어놓으면, 「내면의 기가채드」처럼 단단하고 따뜻한 말투로 심리학과 철학의 관점을 건네요. 오늘 해 볼 작은 행동 하나도 함께요.',
  },
  {
    title: '할 수 없는 것',
    body: '전문 상담 · 진단 · 치료를 대신하지 않아요. 약이나 치료법을 권하지 않아요.',
  },
  {
    title: '대화와 개인정보',
    body: '대화는 저장하지 않아요. 답은 Google Gemini 가 써요. 무료 등급이라 입력한 내용을 Google 이 서비스 개선에 쓰고 사람이 읽을 수 있어요. 전화번호 · 이메일 같은 글자는 보내기 전에 가리지만, 이름 · 연락처 · 주소는 적지 말아 주세요.',
  },
];

export default function AboutView() {
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar title="서비스 안내" backFallback={routes.home} />
      <main className="mx-auto flex w-full max-w-content flex-col gap-6 px-gutter pt-6 pb-10 pb-safe">
        {SECTIONS.map((s) => (
          <section key={s.title} className="flex flex-col gap-2">
            <h2 className="text-title-2 text-fg-primary">{s.title}</h2>
            <p className="text-body-2 text-fg-secondary">{s.body}</p>
          </section>
        ))}
        <section className="flex flex-col gap-2">
          <h2 className="text-title-2 text-fg-primary">도움받을 곳</h2>
          <ul className="flex flex-col text-body-2 text-danger-fg">
            {CRISIS_CONTACTS.map((c) => (
              <li key={c.number}>
                <a
                  href={c.tel}
                  className="inline-flex min-h-11 items-center underline-offset-2 hover:underline"
                >
                  {c.name} {c.number} ({c.note})
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
