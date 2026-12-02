import { handleChatRequest } from '@/features/chat/server';

// 대화는 요청마다 새로 답한다. 🔴 사용자 대화가 들어간 응답은 절대 캐시하지 않는다(CLAUDE.md).
export async function POST(request: Request) {
  return handleChatRequest(request);
}
