import type { Metadata, Viewport } from 'next';
import { Noto_Serif_KR } from 'next/font/google';

import { APP } from '@/shared/config';

import './globals.css';

// 감성 제목 · 인용용 세리프(Figma Type/Display · Type/Quote). 한글 글리프가 커서 미리 불러오지 않는다.
const notoSerifKr = Noto_Serif_KR({
  variable: '--font-noto-serif-kr',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: { default: APP.name, template: `%s · ${APP.name}` },
  description: APP.description,
};

// 노치까지 그리고(safe area 유틸리티로 피한다), 가상 키보드가 뜨면 화면을 줄여 입력창이 키보드 위에 붙게 한다.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: APP.themeColor.light },
    { media: '(prefers-color-scheme: dark)', color: APP.themeColor.dark },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang={APP.locale} className={`${notoSerifKr.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
