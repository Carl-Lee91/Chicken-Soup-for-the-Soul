// 페이지 경로는 여기서만 만든다(CLAUDE.md 「렌더링 · 배포」). 화면 ID: Figma 00 화면 목록.
export const routes = {
  home: '/', // ONB-01
  chat: '/chat', // CHT-01~03 · SAF-01
  about: '/about', // INF-01
  api: {
    chat: '/api/chat',
  },
} as const;
