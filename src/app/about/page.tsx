import type { Metadata } from 'next';

import { AboutView } from '@/views/about';

export const metadata: Metadata = { title: '서비스 안내' };

export default function Page() {
  return <AboutView />;
}
