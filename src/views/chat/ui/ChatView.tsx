import { ChatPanel } from '@/features/chat';
import { APP, routes } from '@/shared/config';
import { TopBar } from '@/shared/ui';

// Figma CHT-01~03 · SAF-01 — 상단바 + 대화(키보드 위 입력창). 화면 높이는 h-dvh.
export default function ChatView() {
  return (
    <div className="flex h-dvh flex-col">
      <TopBar title={APP.name} backFallback={routes.home} infoHref={routes.about} />
      <main className="flex min-h-0 flex-1 flex-col">
        <ChatPanel />
      </main>
    </div>
  );
}
