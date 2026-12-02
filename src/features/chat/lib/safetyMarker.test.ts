import { describe, expect, it } from 'vitest';

import { SAFETY_MARKER, createSafetyMarkerFilter } from './safetyMarker';

function run(pieces: string[]) {
  const filter = createSafetyMarkerFilter();
  let text = '';
  let crisis = false;
  for (const p of pieces) {
    const out = filter.push(p);
    text += out.text;
    crisis ||= out.crisis;
  }
  text += filter.flush().text;
  return { text, crisis };
}

describe('createSafetyMarkerFilter', () => {
  it('맨 앞의 표시를 지우고 위기로 알린다', () => {
    expect(run([`${SAFETY_MARKER}\n말해 줘서 고마워요.`])).toEqual({
      text: '말해 줘서 고마워요.',
      crisis: true,
    });
  });

  it('표시가 여러 조각으로 나뉘어 와도 잡는다', () => {
    expect(run(['[[SA', 'FE', 'TY]]', '\n', '고마워요'])).toEqual({
      text: '고마워요',
      crisis: true,
    });
  });

  it('표시가 없으면 글을 그대로 흘려보낸다', () => {
    expect(run(['1년을 ', '버텼다는 거'])).toEqual({ text: '1년을 버텼다는 거', crisis: false });
  });

  it('[ 로 시작하는 평범한 글은 그대로 둔다', () => {
    expect(run(['[참고] 이건 그냥 글'])).toEqual({ text: '[참고] 이건 그냥 글', crisis: false });
  });

  it('중간에 끼어든 표시도 지우고 위기로 알린다', () => {
    expect(run(['괜찮아요.\n', `${SAFETY_MARKER}\n`, '전화해 주세요.'])).toEqual({
      text: '괜찮아요.\n전화해 주세요.',
      crisis: true,
    });
  });

  it('아주 짧은 답도 끝에서 내보낸다', () => {
    expect(run(['응'])).toEqual({ text: '응', crisis: false });
  });
});
