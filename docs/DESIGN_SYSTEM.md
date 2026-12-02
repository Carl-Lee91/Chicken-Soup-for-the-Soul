# 디자인 시스템

> **기준은 Figma** — [마음을 위한 김치찌개 · MVP](https://www.figma.com/design/SJDM9eO7q09pGLoqLE8z9U)
> (파일 키 `SJDM9eO7q09pGLoqLE8z9U`, 페이지 `ㄴ Foundation`).
> **코드 정본은 [src/app/globals.css](../src/app/globals.css) 의 `@theme`** 다. 이 문서는 둘의 대응표다.
> 값을 바꿀 때는 8장의 순서를 따른다.

## 1. 방향

| 원칙                      | 뜻                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| 글이 주인공이다           | 답변은 길게 읽힌다. 장식보다 여백 · 줄 간격 · 대비를 먼저 챙긴다                            |
| 조용한 바탕, 따뜻한 회색  | 프라이머리 **Moon Shot**(Valspar 8005-2B, `#D4CFC7`) — 차분한 웜 그레이가 서비스의 얼굴이다 |
| 세이지는 AI 와 강조       | 세컨더리 **세이지**(Dulux Soulful Sage 참고, `#A3A794`) — AI 표시 · 링크 · 인용 · 포커스    |
| 가장 강한 행동은 하나     | 화면마다 가장 중요한 행동 하나만 진한 **ink** 알약 버튼(보내기 · 시작하기)                  |
| 둥글고 부드럽게           | 카드 · 말풍선은 큰 라운드(16–24px), 버튼 · 입력창은 알약(`radius-full`)                     |
| 세리프는 마음을 말할 때만 | Noto Serif KR 은 감성 제목 · 철학 인용에만. 나머지는 Pretendard                             |

레퍼런스: 디자인플러스 「2027년을 물들일 컬러 트렌드」(Valspar Moon Shot · Dulux Soulful Sage),
Dribbble 심리 · 명상 앱 시안(차분한 바탕 · 진한 알약 버튼 · 큰 라운드 카드 · 세리프 제목 · 알약 입력창).

## 2. 이름 규칙 — Figma ↔ CSS ↔ Tailwind

| Figma                                  | CSS 변수                   | Tailwind 예                                  |
| -------------------------------------- | -------------------------- | -------------------------------------------- |
| 색 변수 `brand/primary`                | `--color-brand-primary`    | `bg-brand-primary` · `text-brand-on-primary` |
| 간격 변수 `space/4`                    | `calc(var(--spacing) * 4)` | `p-4` · `gap-4` (16px)                       |
| 간격 변수 `space/gutter`               | `--spacing-gutter`         | `px-gutter`                                  |
| 라운드 변수 `radius/lg`                | `--radius-lg`              | `rounded-lg`                                 |
| 크기 변수 `size/content`               | `--container-content`      | `max-w-content`                              |
| 텍스트 스타일 `Type/Title 1 · 22 Bold` | `--text-title-1`           | `text-title-1`                               |
| 효과 스타일 `Elevation/Card`           | `--shadow-card`            | `shadow-card`                                |

- 규칙: Figma 경로의 `/` 를 `-` 로 바꾸고 종류 접두사(`--color-` 등)를 붙인다.
- Figma 변수에는 이 CSS 변수를 **코드 이름(code syntax · WEB)** 으로 적어 둔다. Dev Mode 에서 그대로 보인다.
- 원색(Primitives)은 `:root` 에만 있고 Tailwind 유틸리티를 만들지 않는다. **화면에서는 의미 토큰만 쓴다.**

## 3. 색

### 3.1 원색 팔레트 (Figma `Primitives` — 화면에서 직접 쓰지 않음)

| 단계 | moonshot              | sage                     | night     | clay      |
| ---- | --------------------- | ------------------------ | --------- | --------- |
| 50   | `#F7F6F3`             | `#F2F3EE`                |           | `#FBEEEA` |
| 100  | `#EFEDE8`             | `#E4E6DC`                |           |           |
| 200  | `#E3DFD8`             | `#CDD0C0`                |           | `#F0A898` |
| 300  | `#D4CFC7` ★ Moon Shot | `#B8BCA9`                |           | `#E58A76` |
| 400  | `#B9B3A9`             | `#A3A794` ★ Soulful Sage |           |           |
| 500  | `#908A81`             | `#868B76`                |           | `#B5462F` |
| 600  | `#736E67`             | `#6B705C`                | `#353A31` |           |
| 700  | `#5B5751`             | `#535746`                | `#282C25` | `#8F3523` |
| 800  | `#3E3B37`             | `#3B3E32`                | `#1F221C` |           |
| 900  | `#252321`             | `#262820`                | `#161814` | `#3A211C` |
| 950  |                       |                          | `#121410` |           |

`base/white` = `#FFFFFF`. CSS 이름은 `--moonshot-300` 처럼 `/` 를 `-` 로 바꾼 것이다.
Soulful Sage 는 Dulux 가 공식 값을 내지 않아 공개된 참고값(`#A3A794`)을 썼다.

### 3.2 의미 토큰 (Figma `Color` — Light / Dark 모드)

| Figma 변수               | Light        | Dark         | 쓰는 곳                                      |
| ------------------------ | ------------ | ------------ | -------------------------------------------- |
| `surface/canvas`         | moonshot/50  | night/900    | 화면 바탕                                    |
| `surface/base`           | white        | night/800    | 카드 · 입력창 · 시트                         |
| `surface/subtle`         | moonshot/100 | night/700    | 눌린 목록 · 구분 영역                        |
| `brand/primary`          | moonshot/300 | moonshot/300 | **프라이머리**: 기본 버튼 · 내 말풍선 · 선택 |
| `brand/primary-pressed`  | moonshot/400 | moonshot/200 | 프라이머리 누름                              |
| `brand/primary-soft`     | moonshot/200 | moonshot/800 | 옅은 배경(칩 · 태그)                         |
| `brand/on-primary`       | sage/900     | sage/900     | 프라이머리 위 글자 · 아이콘                  |
| `brand/on-primary-muted` | moonshot/700 | moonshot/700 | 프라이머리 위 보조 글자(시간 등)             |
| `accent/default`         | sage/700     | sage/300     | **세컨더리**: 링크 · AI 표시 · 강조 아이콘   |
| `accent/soft`            | sage/100     | sage/800     | AI 카드 · 인용 블록 배경                     |
| `ink/default`            | sage/900     | moonshot/50  | 가장 강한 버튼(보내기 · 시작하기)            |
| `ink/pressed`            | sage/800     | moonshot/200 | 강한 버튼 누름                               |
| `ink/on-ink`             | moonshot/50  | sage/900     | 강한 버튼 위 글자 · 아이콘                   |
| `fg/primary`             | sage/900     | moonshot/100 | 본문 · 제목                                  |
| `fg/secondary`           | moonshot/700 | moonshot/400 | 보조 설명                                    |
| `fg/tertiary`            | moonshot/600 | moonshot/500 | 플레이스홀더 · 시간 · 비활성                 |
| `line/default`           | moonshot/200 | night/600    | 구분선 · 카드 테두리                         |
| `line/strong`            | moonshot/500 | moonshot/600 | 입력칸 테두리                                |
| `line/focus`             | sage/600     | sage/300     | 키보드 포커스 링                             |
| `danger/default`         | clay/500     | clay/300     | 위기 안내 버튼(전화 걸기)                    |
| `danger/soft`            | clay/50      | clay/900     | 위기 안내 카드 배경                          |
| `danger/fg`              | clay/700     | clay/200     | 위기 안내 글자                               |
| `danger/on-default`      | white        | sage/900     | 위험 버튼 위 글자                            |

CSS 는 `--color-` + 경로(`--color-surface-canvas`), Tailwind 는 `bg-surface-canvas` · `text-fg-primary` · `border-line-default` 처럼 쓴다.
Dark 는 기기 설정(`prefers-color-scheme: dark`)을 따른다.

### 3.3 대비 (WCAG)

글자는 4.5:1, 테두리 · 포커스는 3:1 이상이다.

| 조합                                   | Light | Dark |
| -------------------------------------- | ----- | ---- |
| fg/primary · surface/canvas            | 13.8  | 15.3 |
| fg/secondary · surface/base            | 7.2   | 7.7  |
| fg/tertiary · surface/base             | 5.1   | 4.7  |
| fg/tertiary · surface/canvas           | 4.7   | 5.2  |
| brand/on-primary · brand/primary       | 9.6   | 9.6  |
| brand/on-primary-muted · brand/primary | 4.6   | 4.6  |
| ink/on-ink · ink/default               | 13.8  | 13.8 |
| accent/default · surface/canvas        | 6.9   | 9.2  |
| accent/default · accent/soft           | 5.9   | 5.6  |
| danger/fg · danger/soft                | 6.9   | 7.6  |
| danger/on-default · danger/default     | 5.4   | 5.8  |
| line/strong · surface/base (테두리)    | 3.4   | 3.2  |
| line/focus · surface/canvas (포커스)   | 4.7   | 9.2  |

### 3.4 쓰는 법

- 🔴 Moon Shot 은 밝은 회색이다. **그 위에는 `brand/on-primary` · `brand/on-primary-muted` 만** 쓴다. 흰 글자 · `fg/secondary` 금지.
- Light 에서 Moon Shot 면(버튼 · 말풍선)은 바탕과 대비가 낮다(1.4:1). 글자로 알아볼 수 있는 곳에만 쓰고, 글자 없는 아이콘 버튼에는 쓰지 않는다.
- 한 화면에 `ink` 버튼은 하나만. 나머지 행동은 `brand/primary` 또는 테두리 · 글자 버튼으로.
- 위기 안내 외에는 `danger/*` 를 쓰지 않는다(경고색이 흔하면 위기 카드가 묻힌다).

## 4. 타이포그래피

| Figma 텍스트 스타일                | CSS              | 글꼴                   | 크기 / 줄 / 자간 | 쓰는 곳                       |
| ---------------------------------- | ---------------- | ---------------------- | ---------------- | ----------------------------- |
| `Type/Display · 28 Serif SemiBold` | `--text-display` | Noto Serif KR SemiBold | 28 / 38 / -1%    | 시작 화면 큰 문장 · 감성 제목 |
| `Type/Title 1 · 22 Bold`           | `--text-title-1` | Pretendard Bold        | 22 / 30 / -1%    | 화면 제목                     |
| `Type/Title 2 · 18 SemiBold`       | `--text-title-2` | Pretendard SemiBold    | 18 / 26 / -0.5%  | 섹션 · 카드 제목              |
| `Type/Body 1 · 16 Regular`         | `--text-body-1`  | Pretendard Regular     | 16 / 26 / 0      | **대화 본문**                 |
| `Type/Body 2 · 14 Regular`         | `--text-body-2`  | Pretendard Regular     | 14 / 22 / 0      | 보조 본문 · 설명              |
| `Type/Label · 15 SemiBold`         | `--text-label`   | Pretendard SemiBold    | 15 / 20 / 0      | 버튼 · 칩                     |
| `Type/Caption · 12 Medium`         | `--text-caption` | Pretendard Medium      | 12 / 16 / 0      | 시간 · 메타 정보              |
| `Type/Quote · 17 Serif Regular`    | `--text-quote`   | Noto Serif KR Regular  | 17 / 28 / 0      | 철학자 · 심리학 인용          |

- `--text-*` 는 크기 · 줄 간격 · 자간 · 굵기를 함께 정한다. **글꼴은 따로** 붙인다: 세리프 스타일은 `font-serif text-display`.
- 글꼴: `--font-sans`(Pretendard → 시스템 한글 글꼴), `--font-serif`(Noto Serif KR, `next/font/google`).
  Pretendard 는 Variable 동적 서브셋(`src/shared/assets/fonts/pretendard`)이라 화면에 쓰인 글자 구간만 내려받는다.
- 입력칸 글자는 16px 이상(iOS 확대 방지) — 입력창은 `text-body-1`.

## 5. 간격 · 라운드 · 크기 · 그림자

| Figma                  | 값                     | 코드                                                                |
| ---------------------- | ---------------------- | ------------------------------------------------------------------- |
| `space/1` … `space/16` | 4 … 64px               | Tailwind 기본 단위(`p-1` … `p-16`) — 1·2·3·4·5·6·8·10·12·16 만 쓴다 |
| `space/gutter`         | 20px                   | `px-gutter` (화면 좌우 여백)                                        |
| `radius/sm`            | 8px                    | `rounded-sm`                                                        |
| `radius/md`            | 12px                   | `rounded-md`                                                        |
| `radius/lg`            | 16px                   | `rounded-lg`                                                        |
| `radius/xl`            | 24px                   | `rounded-xl`                                                        |
| `radius/full`          | 9999px                 | `rounded-full` (버튼 · 입력창 · 칩)                                 |
| `size/touch`           | 44px                   | `size-11` · `min-h-11` (누르는 영역 최소)                           |
| `size/content`         | 640px                  | `max-w-content` (대화 폭)                                           |
| `Elevation/Card`       | 0 1 2 · 0 8 24, ink 6% | `shadow-card`                                                       |

🔴 `rounded-sm` 등은 Tailwind 기본값(0.25rem …)이 아니라 위 값으로 바뀌어 있다.

## 6. 컴포넌트

PLAN 5절 화면에 쓰는 부품이다. Figma `ㄴ Components` 의 이름과 코드 이름을 맞춘다. 새 부품은 여기에 더한다.

| 부품              | 쓰는 화면       | 내용                                                                               | Figma | 코드                               |
| ----------------- | --------------- | ---------------------------------------------------------------------------------- | ----- | ---------------------------------- |
| `Button`          | 전체            | `Primary`(Moon Shot) · `Ink`(가장 강한 행동) · `Ghost` · `Danger`(위기 전화), 알약 | 있음  | `shared/ui/Button`(`ButtonLink`)   |
| `IconButton`      | CHT             | 보내기 · 멈춤 · 뒤로. 44px                                                         | 있음  | `shared/ui/IconButton`(`IconLink`) |
| `UserBubble`      | CHT-02          | 내 말풍선. `brand/primary` 바탕, 오른쪽, `radius/xl`                               | 있음  | `features/chat/ui/UserBubble`      |
| `AnswerBlock`     | CHT-02          | AI 답변. 말풍선 없는 본문 + 세이지 AI 표시                                         | 있음  | `features/chat/ui/AnswerBlock`     |
| `QuoteBlock`      | CHT-02          | 철학 인용. `accent/soft` 바탕 + `Type/Quote`                                       | 있음  | `features/chat/ui/QuoteBlock`      |
| `Composer`        | CHT             | 알약 입력창 + 보내기, 글자 수, 키보드 위 고정                                      | 있음  | `features/chat/ui/Composer`        |
| `SuggestionChip`  | CHT-01          | 예시 고민 칩                                                                       | 있음  | `features/chat/ui/SuggestionChip`  |
| `TypingIndicator` | CHT-02          | 답을 쓰는 중 표시(`prefers-reduced-motion` 이면 멈춘 점)                           | 있음  | `features/chat/ui/TypingIndicator` |
| `CrisisCard`      | SAF-01          | 위기 안내. `danger/soft` 바탕 + 전화 걸기 버튼                                     | 있음  | `features/chat/ui/CrisisCard`      |
| `Notice`          | ONB-01 · CHT-03 | 이용 안내 · 오류 안내(`role="status"` / `role="alert"`)                            | 있음  | `shared/ui/Notice`                 |
| `TopBar`          | CHT · INF       | 제목 · 뒤로 · 서비스 안내                                                          | 있음  | `shared/ui/TopBar`                 |

## 7. 접근성

- 대비는 3.3 표를 지킨다. 새 조합을 만들면 계산해서 표에 더한다.
- 누르는 영역 44px 이상, 키보드 포커스는 `line/focus` 2px 링으로 항상 보이게.
- 움직임은 `prefers-reduced-motion` 을 따른다(타이핑 표시 · 스크롤 애니메이션).
- 스트리밍 답변은 화면 낭독기가 한 글자씩 읽지 않게, 다 써진 뒤 한 번에 알린다.

## 8. 바꾸는 순서

1. **Figma 먼저** — 변수 · 스타일을 고치고 코드 이름(WEB)을 적는다. `ㄴ Foundation` 견본이 따라 바뀌는지 본다.
2. **globals.css** — 같은 이름으로 값을 옮긴다(Light 는 `@theme`, Dark 는 `prefers-color-scheme` 블록).
3. **이 문서** — 표를 고친다. 색이면 대비를 다시 계산한다.
4. 커밋은 `style:`(토큰) · `docs:`(문서)로 나눈다.

## 변경 기록

- 2026-12-02 v0.2 — Components 11종 + 아이콘 5(Figma · 코드), MVP 화면 6개
- 2026-12-02 v0.1 — Foundation(원색 32 · 의미 색 23 · 치수 18 · 텍스트 스타일 8 · 효과 1), 커버
