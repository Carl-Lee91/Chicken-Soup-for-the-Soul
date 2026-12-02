// Gemini 무료 등급에서 쓸 모델. 앞에서부터 시도하고, 붐비거나 한도에 걸리면 다음 모델로 넘어간다(shared/api).
// 2026-12-02 무료 등급 키로 응답을 확인한 모델만 둔다. 바꾸면 PLAN 6.5 와 README 를 같이 고친다.
export const AI_MODELS = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite'] as const;
