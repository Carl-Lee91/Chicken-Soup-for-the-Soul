// 개인정보 가리기 — Gemini 무료 등급은 입력을 Google 이 제품 개선에 쓰고 사람이 읽을 수 있다(PLAN 8절).
// 서버에서 보내기 전에 전화번호 · 이메일 · 주민등록번호 · 카드번호 모양을 가린다.

export const MASK = '[가림]';

// 순서가 중요하다: 긴 숫자(주민번호 · 카드)를 먼저 가려야 전화번호 규칙이 일부만 먹지 않는다.
const PII_PATTERNS: RegExp[] = [
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, // 이메일
  /(?<!\d)\d{6}[-\s]?[1-8]\d{6}(?!\d)/g, // 주민등록번호
  /(?<!\d)(?:\d{4}[-\s]?){3}\d{4}(?!\d)/g, // 카드번호(16자리)
  /(?<![\d+])(?:\+?82[-\s]?|0)1[016789][-\s.]?\d{3,4}[-\s.]?\d{4}(?!\d)/g, // 휴대전화
  /(?<!\d)0\d{1,2}-\d{3,4}-\d{4}(?!\d)/g, // 일반 전화(하이픈 있는 것만)
];

export function maskPersonalInfo(text: string): string {
  return PII_PATTERNS.reduce((acc, pattern) => acc.replace(pattern, MASK), text);
}
