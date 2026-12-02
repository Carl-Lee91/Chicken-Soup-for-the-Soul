import 'server-only';

import { readAiConfig } from './serverEnv';

export { AI_MODELS } from './ai';
export type { AiConfig } from './serverEnv';

/** 요청마다 process.env 를 읽는다(배포 환경변수를 바꾼 뒤 다시 빌드하지 않아도 되게). */
export function getAiConfig() {
  return readAiConfig(process.env);
}
