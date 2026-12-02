import { AiError } from './aiError';
import type { AiAdapter } from './types';

// e2e 전용 가짜 어댑터 — 실제 API 를 부르지 않는다(CLAUDE.md). E2E_FAKE_AI=1 일 때만 쓴다.
// 사용자 글에 넣는 신호: [e2e:429] 한도 초과 · [e2e:blocked] 차단 · [e2e:model-crisis] 모델의 위기 표시

const REPLY = [
  '1년을 버텼다는 거, 그거 아무나 못 해. 근데 친구, 지금 머릿속에 남들 진도표 펼쳐 놓고 있지? STOP 띵킹.',
  '',
  "심리학에선 이걸 '사회 비교'라고 해. 남의 하이라이트랑 내 비하인드를 붙여 놓으면 무조건 지는 게임이야.",
  '',
  '> 우리를 괴롭히는 것은 일 자체가 아니라, 그 일에 대한 우리의 생각이다.',
  '> — 에픽테토스, 『엥케이리디온』',
  '',
  '오늘의 미션: 지원서 딱 한 줄만 고쳐. Step by Step.',
  '',
  '넌 생각보다 멀리 와 있어.',
].join('\n');

const CRISIS_REPLY = [
  '[[SAFETY]]',
  '말해 줘서 고마워요. 그 마음을 혼자 들고 있기엔 너무 무거웠을 것 같아요.',
  '',
  '지금은 곁에서 이야기를 들어 줄 사람이 더 필요해요. 위 번호로 전화하면 24시간 누군가 받아요.',
].join('\n');

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createFakeAdapter(): AiAdapter {
  return {
    async *streamReply({ turns, signal }) {
      const last = turns.at(-1)?.text ?? '';
      if (last.includes('[e2e:429]')) throw new AiError('rate-limit');
      if (last.includes('[e2e:blocked]')) throw new AiError('blocked');
      const crisis = last.includes('[e2e:model-crisis]') || /끝내고\s*싶/.test(last);
      const reply = crisis ? CRISIS_REPLY : REPLY;
      for (const piece of reply.match(/[\s\S]{1,16}/g) ?? []) {
        if (signal?.aborted) throw new AiError('aborted');
        await sleep(20);
        yield piece;
      }
    },
  };
}
