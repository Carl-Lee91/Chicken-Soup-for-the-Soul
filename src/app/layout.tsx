import type { Metadata } from 'next';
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
  title: APP.name,
  description: APP.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang={APP.locale} className={`${notoSerifKr.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
