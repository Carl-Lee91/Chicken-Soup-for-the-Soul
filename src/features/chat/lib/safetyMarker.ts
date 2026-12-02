// 모델이 위기 신호를 보면 답 맨 앞에 붙이는 표시(시스템 프롬프트). 화면에는 보이지 않게 지우고 위기로 알린다.
export const SAFETY_MARKER = '[[SAFETY]]';

const MARKER_LINE = /\[\[SAFETY\]\][ \t]*\n?/g;
const MARKER_AT_END = /\[\[SAFETY\]\][ \t]*$/;

/**
 * 스트리밍 글에서 [[SAFETY]] 를 걸러낸다. 표시가 여러 조각에 걸쳐 올 수 있어서,
 * 표시의 앞부분일 수 있는 꼬리는 다음 조각이 올 때까지 잡아 둔다. 표시 바로 뒤 줄바꿈도 지운다.
 */
export function createSafetyMarkerFilter() {
  let pending = '';
  let skipNewline = false;

  const holdLength = (text: string) => {
    for (let n = Math.min(SAFETY_MARKER.length, text.length); n > 0; n--) {
      if (SAFETY_MARKER.startsWith(text.slice(-n))) return n;
    }
    return 0;
  };

  return {
    push(chunk: string): { text: string; crisis: boolean } {
      let text = pending + chunk;
      pending = '';
      let crisis = false;

      if (skipNewline) {
        const lead = text.match(/^[ \t]*\n/);
        if (lead) {
          text = text.slice(lead[0].length);
          skipNewline = false;
        } else if (/^[ \t]*$/.test(text)) {
          pending = text; // 줄바꿈이 올지 더 기다린다
          return { text: '', crisis };
        } else {
          skipNewline = false;
        }
      }

      if (text.includes(SAFETY_MARKER)) {
        crisis = true;
        if (MARKER_AT_END.test(text)) skipNewline = true;
        text = text.replace(MARKER_LINE, '');
      }

      const hold = holdLength(text);
      pending = text.slice(text.length - hold);
      return { text: text.slice(0, text.length - hold), crisis };
    },
    flush(): { text: string } {
      const text = skipNewline ? pending.replace(/^[ \t]+$/, '') : pending;
      pending = '';
      skipNewline = false;
      return { text };
    },
  };
}
