import type { Metadata } from 'next';

import { ChatView } from '@/views/chat';

export const metadata: Metadata = { title: '대화' };

export default function Page() {
  return <ChatView />;
}
