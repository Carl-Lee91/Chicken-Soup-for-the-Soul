import { create } from 'zustand';

import { chatReducer, initialChatState } from './chatState';
import type { ChatAction, ChatState } from './chatState';

// 대화는 저장하지 않는다(PLAN 8절) — 브라우저 메모리에만 둔다. 다만 대화 ↔ 서비스 안내를 오가는 동안에는
// 사라지지 않게 화면 밖(모듈)에 둔다. 새로고침 · 창 닫기면 사라진다. localStorage 등에 쓰지 않는다.
type ChatStore = ChatState & { dispatch: (action: ChatAction) => void };

export const useChatStore = create<ChatStore>((set) => ({
  ...initialChatState,
  dispatch: (action) => set((state) => chatReducer(state, action)),
}));
