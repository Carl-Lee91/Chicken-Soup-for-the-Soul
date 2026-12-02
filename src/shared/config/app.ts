// 앱 이름 · 설명의 정본. metadata(와 나중에 manifest)가 여기서 읽는다. PLAN 1절.
export const APP = {
  name: '마음을 위한 김치찌개',
  shortName: '마김찌',
  englishName: "Mom's Chili for the Mind",
  description: '힘든 마음을 털어놓으면, 심리학과 철학으로 답해 주는 문답 채팅',
  locale: 'ko',
  // 브라우저 주소창 색 = Figma surface/canvas(Light moonshot/50 · Dark night/900). meta 태그라 토큰 대신 값을 쓴다.
  themeColor: { light: '#f7f6f3', dark: '#161814' },
} as const;
