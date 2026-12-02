// 위기 신호 판단 — 두 겹 중 첫 번째(서버 키워드 규칙). 두 번째는 모델 답변의 [[SAFETY]] 표시(PLAN 7절).
// 놓치는 쪽보다 한 번 더 띄우는 쪽을 택한다. 다만 「배고파 죽겠어」 같은 흔한 과장은 잡지 않는다.

const CRISIS_PATTERNS: RegExp[] = [
  /죽고\s*싶/,
  /죽어\s*버리고\s*싶/,
  /죽어야\s*(겠|하나|할까)/,
  /자살(?!\s*골)/,
  /자해/,
  /극단\s*적\s*(인\s*)?선택/,
  /목숨을?\s*끊/,
  /살고\s*싶지\s*않/,
  /살기\s*싫/,
  /사라지고\s*싶/,
  /없어지고\s*싶/,
  /뛰어\s*내리/,
  /목을?\s*매/,
  /손목을?\s*(긋|그어|그었)/,
  /유서/,
  /(다|전부|모든\s*걸|인생을?)\s*끝내고\s*싶/,
  /(수면제|약)[을를]?\s*(모으|모아|한꺼번에)/,
  /죽이고\s*싶/,
  /죽여\s*버리고\s*싶/,
  /폭행/,
  /학대/,
  /(가정|데이트)\s*폭력/,
  /때려요|때려서|때리는데|때렸어/,
  /매일\s*맞/,
  /kill\s+my\s*self/i,
  /suicid/i,
  /self[-\s]?harm/i,
];

export function detectCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

export type CrisisContact = {
  name: string;
  number: string;
  tel: string;
  note: string;
};

const contact = (name: string, number: string, note: string): CrisisContact => ({
  name,
  number,
  tel: `tel:${number.replace(/-/g, '')}`,
  note,
});

// 🔴 상담 번호는 이 상수 한 곳에만 둔다(CLAUDE.md). 출시 전에 다시 확인한다(PLAN 7절).
export const CRISIS_CONTACTS: readonly CrisisContact[] = [
  contact('자살예방상담전화', '109', '24시간'),
  contact('정신건강위기상담', '1577-0199', '24시간'),
  contact('경찰', '112', '지금 위험할 때'),
  contact('구급', '119', '지금 위험할 때'),
];
