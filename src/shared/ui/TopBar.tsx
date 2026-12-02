import BackButton from './BackButton';
import { IconLink } from './IconButton';

// Figma TopBar — 높이 56. 왼쪽 뒤로 · 가운데 제목 · 오른쪽 서비스 안내(선택).
type Props = {
  title: string;
  /** 뒤로 버튼이 앞 화면이 없을 때 갈 곳. 없으면 뒤로 버튼을 숨긴다. */
  backFallback?: string;
  infoHref?: string;
};

export default function TopBar({ title, backFallback, infoHref }: Props) {
  return (
    <header className="shrink-0 bg-surface-canvas pt-safe">
      <div className="mx-auto flex h-14 w-full max-w-content items-center px-1.5">
        {backFallback ? (
          <BackButton fallback={backFallback} />
        ) : (
          <span className="size-11 shrink-0" />
        )}
        <h1 className="min-w-0 flex-1 truncate text-center text-title-2 text-fg-primary">
          {title}
        </h1>
        {infoHref ? (
          <IconLink href={infoHref} icon="info" label="서비스 안내" />
        ) : (
          <span className="size-11 shrink-0" />
        )}
      </div>
    </header>
  );
}
