import { describe, expect, it } from 'vitest';

import { toAnswerBlocks } from './answerBlocks';

describe('toAnswerBlocks', () => {
  it('빈 줄로 문단을 나눈다', () => {
    expect(toAnswerBlocks('첫 문단\n이어지는 줄\n\n둘째 문단')).toEqual([
      { type: 'paragraph', text: '첫 문단\n이어지는 줄' },
      { type: 'paragraph', text: '둘째 문단' },
    ]);
  });

  it('「> 」 줄은 인용으로, 「> — 」 줄은 출처로 묶는다', () => {
    expect(
      toAnswerBlocks(
        '심리학에선 이걸 사회 비교라고 해.\n\n> 우리를 괴롭히는 것은 일이 아니라 생각이다.\n> — 에픽테토스, 『엥케이리디온』\n\n오늘의 미션: 한 줄만.',
      ),
    ).toEqual([
      { type: 'paragraph', text: '심리학에선 이걸 사회 비교라고 해.' },
      {
        type: 'quote',
        text: '우리를 괴롭히는 것은 일이 아니라 생각이다.',
        source: '에픽테토스, 『엥케이리디온』',
      },
      { type: 'paragraph', text: '오늘의 미션: 한 줄만.' },
    ]);
  });

  it('출처 없는 인용도 받는다', () => {
    expect(toAnswerBlocks('> 한 줄 인용')).toEqual([{ type: 'quote', text: '한 줄 인용' }]);
  });

  it('쓰는 중이라 빈 글이면 블록이 없다', () => {
    expect(toAnswerBlocks('')).toEqual([]);
  });
});
