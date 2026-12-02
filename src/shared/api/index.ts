// 어디서 import 해도 안전한 것만(SDK 없음). 실제 어댑터는 ./server 로.
export { AiError, toAiError } from './aiError';
export type { AiErrorCode } from './aiError';
export type { AiAdapter, AiReplyRequest, AiTurn } from './types';
