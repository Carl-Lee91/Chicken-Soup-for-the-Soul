@AGENTS.md

# Project Rules — chicken-soup-for-the-soul (Next.js + FSD)

> 위 `@AGENTS.md` 는 Next.js 가 만드는 에이전트 안내 파일이다(16.4 이하는 `create-next-app` 이 만들고,
> 16.5 부터는 `next dev` 가 관리 블록을 다시 쓴다). **지우지 말고 함께 커밋한다.**
> 이 Next.js 는 학습 데이터와 다를 수 있으니, 확실하지 않으면 `node_modules/next/dist/docs/` 의
> 해당 가이드를 먼저 읽는다.

「**마음을 위한 김치찌개**」(영어판 이름 Mom's Chili for the Mind — MVP 는 한국어만)의 웹이다. 사용자가 힘든 일 · 사연을 채팅으로 털어놓으면,
AI 가 「내면의 기가채드」 말투로 심리학 · 철학 관점의 답을 준다. 지금 범위는 **MVP**: 시작 → 대화 → 위기 안내.

스택: Next.js 16.4(App Router · Turbopack) · React 19.3 · TypeScript 5.9 · Tailwind CSS 4 · pnpm · Vercel · Gemini API(무료 등급).

## 지금 상태 — 남은 세팅

초기 세팅과 MVP 화면(ONB-01 · CHT-01~03 · SAF-01 · INF-01)은 만들어졌다. 남은 것은 아래뿐이다.
끝내면 이 목록에서 지운다. 없는 명령 · 검사를 돌렸다고 보고하지 않는다.

- [ ] Figma ✏️ 와이어프레임 · 📋 화면 설계서 보드(화면 · 화면 목록 · IA 는 있다)
- [ ] 실기기 확인: iOS Safari · Android Chrome 에서 키보드 위 입력창 · safe area · 전화 걸기(tel:)
- [ ] 출시 전: 상담 번호 재확인(PLAN 7절), 상표 검색(PLAN Q7), 요청 빈도 제한(PLAN Q5)

## 🔴 기획 기준

- 제품 범위 · 결정의 정본은 [docs/PLAN.md](docs/PLAN.md) 다. 기능 작업 전에 해당 절을 먼저 읽는다.
- 🔴 **새 기능 · 기획 변경은 PLAN.md 를 먼저 고쳐 사용자에게 보여 주고, 승인받은 뒤 만든다.**
- PLAN.md 10절 「열린 질문」은 정해지기 전까지 만들지 않는다.
- 기획에 없는 것은 만들지 않는다. 기획과 다르게 해야 할 이유가 생기면 **먼저 보고**한다. 조용히 바꾸지 않는다.
- 작업 중 결정이 바뀌면 같은 작업 안에서 PLAN.md 도 고친다(`docs:` 커밋으로 분리).

## 🔴 AI 답변 · 안전 — 이 서비스에서 가장 조심할 곳

사용자는 힘든 상태에서 민감한 이야기를 적는다. 아래는 기능보다 먼저다.

- **AI 호출은 서버에서만** 한다: Route Handler(`src/app/api/chat/route.ts`) → `features/chat/server.ts`.
  키는 브라우저 번들에 절대 넣지 않는다(`NEXT_PUBLIC_` 금지).
- 제공사는 **Gemini API 무료 등급**(PLAN 6.5). 공식 SDK 를 쓰고, 연동 전에 공식 문서(context7 · ai.google.dev)로
  SDK 사용법 · 모델 ID · 무료 한도를 확인한다. 기억으로 짐작하지 않는다. 모델 ID 는 `shared/config` 한 곳에 둔다.
- 제공사 호출은 `shared/api` 의 서버 전용 어댑터(`server.ts`) 한 곳에 모은다. 제공사를 바꿀 때 여기만 고친다.
- 🔴 **무료 등급은 입력 · 답변을 Google 이 제품 개선에 쓰고 사람이 읽을 수 있다.** 그래서:
  - 시작 화면 · 서비스 안내에 이 사실과 「이름 · 연락처 · 주소 같은 개인정보는 적지 마세요」를 알린다.
  - 서버에서 보내기 전에 전화번호 · 이메일 · 주민등록번호 · 카드번호 모양을 가린다(`entities/safety` 순수 함수, 테스트로 고정).
  - 서버 로그에 사용자 글 원문을 남기지 않는다(길이 · 오류 종류만).
- **대화는 저장하지 않는다.** React 상태(메모리)에만 둔다. `localStorage` · `sessionStorage` · DB · 쿠키에 쓰지 않는다.
- 말투 「내면의 기가채드」 규칙은 PLAN 6.1–6.4 다. 시스템 프롬프트(`features/chat/lib/systemPrompt.ts`)가 코드 정본이고,
  규칙을 바꾸면 PLAN 6절도 같이 고친다. 🔴 욕설 · 비하 · 인신공격 금지, 위기 신호면 말투를 끄고 차분한 존댓말.
- 🔴 **위기 신호 → `SAF-01` 카드를 답변보다 먼저** 띄운다. 판단은 두 겹(서버 키워드 규칙 + 모델 답변의 위기 표시)이고
  하나라도 걸리면 띄운다. 상담 번호(109 · 1577-0199 · 112/119)는 `entities/safety` 상수 한 곳에만 둔다.
- 지어낸 인용은 금지다(PLAN 6.4).
- 실패마다 **다음에 무엇을 하면 되는지** 보여 준다: 무료 한도 초과(429) · 안전 필터 차단 · 네트워크 오류 · 키 없음.
  입력한 글은 지우지 않는다.
- 입력 2,000자 · 한 대화 20번 주고받기 제한은 화면과 **서버 양쪽**에서 검사한다.
- 🔴 테스트 · e2e 에서 실제 API 를 부르지 않는다. 어댑터를 가짜로 바꿔 끼운다(고정 답을 흘려보내는 가짜 스트림).
- 실제 답변 품질(말투 · 인용 · 위기 대응)은 테스트가 대신하지 못한다. 프롬프트를 바꾸면 PLAN 6.3 예시와
  위기 문장 몇 개로 직접 돌려 보고 결과를 보고한다.

## 외부 연동은 키가 없어도 코드가 완성돼 있어야 한다

외부 키 · 설정이 필요한 기능(Gemini 키, 이후 요청 제한 저장소 등)은 **키를 나중에 넣어도 곧바로 동작하도록** 로직을 다 짜 둔다.

1. 필요한 환경변수를 `shared/config` 의 zod 스키마와 [.env.example](.env.example) 에 추가한다
2. 값이 없을 때는 그 자리에 **무엇이 빠졌는지 보이는 대체 화면**을 둔다 — 조용히 빈 화면이 되면 안 된다
   (예: `GEMINI_API_KEY` 가 없으면 대화 화면이 「GEMINI_API_KEY 설정이 필요해요」를 띄운다)
3. 값이 채워지면 코드 변경 없이 살아나야 한다
4. 배포에 필요한 값이면 Vercel 환경변수(Production · Preview)에 넣고 README 의 「배포」 절에도 적는다

## 🔴 디자인 — Figma 가 기준이다

디자인 기준은 Figma 파일 [마음을 위한 김치찌개 · MVP](https://www.figma.com/design/SJDM9eO7q09pGLoqLE8z9U) 다
(파일 키 `SJDM9eO7q09pGLoqLE8z9U`). **디자인 시스템과 화면은 Figma 를 따르고, 코드를 Figma 에 맞춘다.**
대응표는 [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md), 토큰의 코드 정본은 [src/app/globals.css](src/app/globals.css) 의 `@theme`.

- 페이지 구성: 커버 · 🎨 디자인시스템(ㄴ Foundation · ㄴ Components) · 🗺 IA · ✏️ 와이어프레임 · 📋 화면 설계서(ㄴ 00 화면 목록) · 🖥 MVP 화면.
  지금 있는 것: 커버 · Foundation · Components(11종 + 아이콘 5) · MVP 화면 6개 · 00 화면 목록 · IA. 와이어프레임 · 설계서 보드는 아직 없다.
- 화면은 **화면 ID** 로 부른다: `ONB` 시작 · `CHT` 대화 · `SAF` 위기 안내 · `INF` 서비스 안내.
  정본은 📋 00 화면 목록이다(그려지기 전까지는 PLAN 5절). 코드 주석 · 테스트에서도 이 ID 를 쓴다(`Figma CHT-02`).
  새 화면은 ID 를 붙여 MVP 화면에 그리고, 화면 목록 · 설계서 · 와이어프레임 · IA 도 같이 고친다.
- 토큰 이름은 Figma 변수 경로의 `/` 를 `-` 로 바꾼 것이다: 색 `brand/primary` → `--color-brand-primary`(`bg-brand-primary`),
  라운드 `radius/lg` → `--radius-lg`, 간격 `space/4` → Tailwind `4`(16px), 텍스트 스타일 `Type/Title 1 · 22 Bold` → `--text-title-1`.
  Figma 에 새 변수 · 스타일이 생기면 같은 규칙으로 옮기고, 변수의 코드 이름(code syntax · WEB)에 CSS 변수를 적는다.
- 🔴 프라이머리 **Moon Shot(`#D4CFC7`)은 밝은 회색**이다. 그 위 글자 · 아이콘은 `brand/on-primary`(진한 잉크)만 쓴다 — 흰 글자 금지.
  한 화면에서 가장 강한 행동 하나(보내기 · 시작하기)는 `ink` 버튼으로 한다.
- 화면 하나를 고치기 전에 Figma 의 해당 프레임을 먼저 읽는다(Figma MCP `get_design_context`, 이전에 `figma-design-to-code`
  지침을 읽는다). Figma 에 없는 값 · 화면을 코드에서 만들었다면 **Figma 에도 추가**한다.
- Figma 와 다르게 해야 할 이유가 생기면(예: 웹에서만 필요한 상태 안내) **먼저 보고**하고 PLAN.md 에 적는다.
- Figma 를 고칠 때는 `use_figma` 전에 `figma-use` 지침을 읽고(라이브러리 자산이면 `figma-generate-library` 도), 파일의 이름 규칙
  (컴포넌트 · 변수 · 프레임)을 따른다. 고친 뒤 스크린샷으로 확인한다. Figma 를 고칠 수 없으면 무엇이 반영되지 않았는지 적어서 보고한다.
- 밈 속 실존 인물의 사진 · 얼굴 · 이름은 디자인 어디에도 쓰지 않는다.

## 🔴 지원 기기 — 모바일 우선, 데스크톱까지

밤에 휴대폰으로 짧게 들어오는 사람이 주 사용자다. **휴대폰을 먼저 짜고** `md:` · `lg:` 로 넓힌다.

| 폭            | 대표 기기                 | 배치                                           |
| ------------- | ------------------------- | ---------------------------------------------- |
| 기본(~767px)  | 휴대폰 360~440, 폴드 커버 | 한 줄, 좌우 `px-gutter`(20px)                  |
| `md:` 768px~  | 태블릿 세로, 폴드 펼침    | 대화 `max-w-content`(640) 가운데 정렬          |
| `lg:` 1024px~ | 태블릿 가로, 데스크톱     | 같은 배치 유지(옆 영역은 기획에 생기면 만든다) |

- 높이는 `h-dvh`. 노치 · 홈 표시줄은 `env(safe-area-inset-*)` 로 피한다(쓸 때 유틸리티로 만든다).
- 🔴 **입력창은 가상 키보드 위에 붙어 있어야 한다.** iOS Safari · Android Chrome 실기기에서 확인한다.
- 답변이 써지는 동안 사용자가 위로 스크롤했으면 자동 스크롤을 멈춘다. 화면이 사용자 의지와 상관없이 튀지 않게 한다.
- 누르는 것 44px 이상, 입력칸 글자 16px 이상(iOS 확대 방지). `prefers-reduced-motion` 을 따른다.
- 배치만 다르면 CSS(`md:` · `lg:`)로 한다. 같은 내용을 폭마다 두 번 그려 숨기지 않는다(숨긴 쪽도 테스트 · 화면 낭독기에 잡힌다).
- 🔴 **확인**: 화면을 고치면 아래 기기에서 스크린샷으로 넘침 · 잘림 · 겹침이 없는지 본다(`pnpm test:e2e` 가 같은 목록으로 돈다 — [playwright.config.ts](playwright.config.ts)).

  | 이름                 | 크기     |
  | -------------------- | -------- |
  | Galaxy S24           | 360×780  |
  | iPhone 15            | 393×852  |
  | Galaxy Z Fold 7 펼침 | 984×1016 |
  | iPad Pro 11 세로     | 834×1194 |
  | 데스크톱             | 1440×900 |

---

## 아키텍처: Feature-Sliced Design (FSD)

### 레이어와 의존 방향

```
app → views → widgets → features → entities → shared
```

- **상위 레이어만 하위 레이어를 import** 할 수 있다. 역방향 금지.
- **같은 레이어 내 슬라이스 간 import 금지.**
  - 예외: **entities 끼리는 타입만** 가져올 수 있다(`import type`, 상대의 `index.ts` 로).
- `widgets` 는 cross-feature 합성 UI 가 실제로 필요해질 때까지 도입하지 않는다.
- 여러 feature 가 같이 쓰는 도메인 규칙(위기 판단, 대화 제한 등)은 순수 함수로 `entities` 에 둔다.

**경계는 `pnpm lint` 가 강제한다**(`eslint-plugin-boundaries`, [eslint.config.mjs](eslint.config.mjs)). 위반하면 린트가 실패한다.
`src/` 바로 아래나 레이어 밖에 파일을 두면 `boundaries/no-unknown-files` 에 걸린다 — 두지 않는다.
`proxy.ts` 처럼 Next.js 가 `src/` 바로 아래를 요구하는 파일이 필요해지면 `boundaries/files` 로 분류해 예외를 둔다.

### 이 프로젝트에서 무엇을 어디에 두나

| 무엇                                                              | 레이어 / 슬라이스                  |
| ----------------------------------------------------------------- | ---------------------------------- |
| 대화 메시지 타입, 대화 규칙(턴 · 길이 제한, 입력 검증)            | `entities/conversation`            |
| 위기 신호 판단, 상담 번호, 개인정보 가리기                        | `entities/safety` (순수 함수)      |
| 입력 · 보내기 · 스트리밍 표시 · 멈춤 · 다시 보내기                | `features/chat` (`ui/` · `model/`) |
| 시스템 프롬프트, 서버 대화 처리(검증 → 가리기 → 호출 → 위기 표시) | `features/chat/server.ts`          |
| AI 제공사 어댑터, 공통 오류 변환                                  | `shared/api` (`server.ts`)         |
| 화면 조립, 화면 상태                                              | `views/*` (`ui/` · `model/`)       |
| 디자인 시스템 부품                                                | `shared/ui`                        |
| 앱 정보 · 페이지 경로 · 환경변수 · 모델 ID                        | `shared/config`                    |

### 🔴 Next.js 라 달라지는 것 — `pages` 가 아니라 `views`

FSD 표준 레이어 이름은 `pages` 지만 Next.js 의 `pages/` 라우터와 겹친다.
그래서 이 저장소에서는 **`src/views/`** 로 부른다. 역할은 FSD 의 pages 와 같다.

**`src/app/` 은 Next.js 라우팅 파일만 둔다.** 라우트 파일은 얇게 유지하고 화면은 `views` 에서 조립한다.

```tsx
// src/app/chat/page.tsx  ← 라우팅만
import { ChatView } from '@/views/chat';
export default function Page() {
  return <ChatView />;
}
```

### 슬라이스 구조

```
features/<name>/
├── ui/        컴포넌트
├── model/     상태, 훅, 비즈니스 로직
├── api/       서버 호출, query/mutation, query key
├── lib/       슬라이스 내부 유틸
├── index.ts   public API — 어디서 import 해도 안전한 것만 re-export
└── server.ts  서버 전용 진입점(첫 줄 `import 'server-only'`)
```

- **외부에서는 public API(`index.ts` · `server.ts`)만 import.** 슬라이스 **내부**에서는 상대 경로를 쓴다. 그 밖의 깊은 경로 import 는 금지다.
- 키 · 시스템 프롬프트 · 제공사 SDK 처럼 서버에만 있어야 하는 것은 `server.ts` 로만 내보낸다. `'server-only'` 는 Next.js 가 자체 처리하므로 패키지를 설치하지 않는다.

### 🔴 렌더링 · 배포 — Vercel

- Vercel 에서 서버와 함께 돈다. `main` → 운영(Production), `dev` → 미리보기(Preview). 푸시하면 Vercel 이 자동으로 배포한다.
- Server Component 가 기본이다. **`"use client"` 는 필요한 곳에만, 가능한 한 잎(leaf)에 가깝게** 붙인다.
- 대화는 Route Handler 가 **요청마다** 스트리밍으로 답한다. 🔴 사용자 대화가 들어간 응답 · 데이터는 절대 캐시하지 않는다.
- `next.config.ts` 에 `cacheComponents` · `partialPrefetching` 이 켜져 있다(16.4 `create-next-app` 기본값). 캐시(`use cache` 등)를
  쓰기 전에 `node_modules/next/dist/docs/` 의 해당 가이드를 먼저 읽는다.
- 링크 · 이동 경로는 `shared/config` 의 `routes` 로만 쓴다. `public/` 파일 경로도 `shared/config` 에서 만든다.
- 앱 이름 · 설명 · 테마 색은 `shared/config/app.ts` 하나에서 metadata 와 manifest 가 같이 쓴다(만들 때).

### 상태 관리 정책

| 무엇                                     | 어디                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| 대화 진행(메시지 · 스트리밍 · 오류)      | `features/chat` 의 `model/` reducer. 전이 규칙은 순수 함수로            |
| 서버 데이터                              | 지금은 없다. 생기면 클라이언트에서 TanStack Query 로 받는다             |
| 클라이언트 UI 상태가 여러 화면에 걸칠 때 | Zustand(필요해질 때 도입)                                               |
| 폼 상태                                  | 지금은 컴포넌트 상태. 폼이 늘어나면 react-hook-form + zod               |
| URL 상태                                 | `useSearchParams` / `params` — 🔴 사연 · 대화 내용은 URL 에 넣지 않는다 |

> 라이브러리는 **첫 기능이 필요로 할 때 넣는다.** 미리 깔아 두면 무엇이 왜 필요했는지가 기록에서 사라진다.
> 최근 1년 안에 업데이트가 없는 패키지는 쓰지 않는다.

### Query Key 규칙 (TanStack Query 도입 시)

- Query key 는 쓰는 슬라이스의 `api/queryKeys.ts` 에 정의한다. **중앙 집중 금지.**
- 키 모양은 `[domain, operation, ...params]`.

### 에러 처리

- AI 제공사 호출과 오류 변환(429 · 차단 · 네트워크 · 키 없음 → 앱 오류 종류)은 **`shared/api` 에 단일 구현**한다.
- 슬라이스에서 ad-hoc `try/catch` 후 UI 를 직접 부르지 않는다. 에러는 상태로 올려 화면이 그린다.

## 환경변수

- 서버 전용 값은 접두사 없이 둔다: `GEMINI_API_KEY`. 브라우저에 보내도 되는 값만 `NEXT_PUBLIC_` 을 붙인다.
- `process.env` 를 곳곳에서 직접 읽지 않는다. `shared/config` 의 zod 스키마로 읽는다(서버 값은 `server.ts` 로만 내보낸다).
- 🔴 `NEXT_PUBLIC_` 값은 **누구나 볼 수 있다.** 키 · 비밀은 절대 넣지 않는다.
- 로컬은 `.env.local`(커밋 금지), 배포는 Vercel 환경변수에 넣는다.

---

## TDD — 이 프로젝트의 기본

**테스트를 먼저 쓴다.** 순서가 규칙이다.

1. **빨강** — 기대 동작을 표현하는 테스트를 먼저 쓴다. 이 시점에 실패해야 한다.
2. **초록** — 통과시키는 **최소한의** 구현을 쓴다.
3. **리팩터** — 통과 상태를 유지하며 구조를 고친다.

| 대상                                       | 어디                           | 도구                                          |
| ------------------------------------------ | ------------------------------ | --------------------------------------------- |
| 순수 함수 · 상태 전이 · 위기 판단 · 가리기 | `*.test.ts` (대상과 같은 폴더) | Vitest                                        |
| 커스텀 hook                                | `*.test.ts`                    | Vitest + `renderHook`                         |
| 클라이언트 컴포넌트                        | `*.test.tsx`                   | Vitest + Testing Library + jsdom              |
| 대화 전체 흐름 · 기기별 배치               | `e2e/*.spec.ts`                | Playwright + 가짜 AI 어댑터(고정 답 스트리밍) |

- 테스트 파일은 **대상 코드와 같은 슬라이스 안에 둔다(co-locate).**
- 🔴 async Server Component 는 jsdom 으로 렌더되지 않는다. 로직을 순수 함수로 빼서 테스트하고 렌더 결과는 e2e 로 본다.
- 🔴 실제 AI API 를 부르는 테스트는 만들지 않는다(비용 · 무료 한도 · 결과가 매번 다름).
- e2e 의 앱 알림은 `appAlert(page)`(`<main>` 안)로 찾는다. Next.js 의 경로 안내 요소도 `role="alert"` 다.
- e2e 는 가짜 AI(`E2E_FAKE_AI=1`, `shared/api/fakeAi.ts`)로 돈다. 사용자 글의 `[e2e:429]` · `[e2e:blocked]` · `[e2e:model-crisis]` 로 오류 · 차단 · 모델 위기 표시를 흉내 낸다.
- e2e 도우미 이름은 `use` 로 시작하지 않는다(React 훅 규칙 린트에 걸린다).
- e2e 는 Chromium 에뮬레이션이다. iOS Safari · Android Chrome 실기기 결과를 대신하지 않는다 — 보고할 때 구분한다.

### 반드시 커버해야 하는 경로

- 위기 신호 판단(키워드 규칙 + 모델 표시 결합) — **놓치면 안 되는 문장 목록을 테스트로 고정**한다
- 개인정보 가리기(전화번호 · 이메일 · 주민등록번호 · 카드번호, 그리고 가리면 안 되는 평범한 숫자)
- 대화 상태 전이(보내기 → 스트리밍 → 완료 / 멈춤 / 오류 → 다시 보내기), 입력 길이 · 턴 제한
- 스트림 조각 파싱, 제공사 오류 → 사용자 문구(429 · 차단 · 네트워크 · 키 없음)
- 빈 상태 / 오류 상태 / 설정 누락 UI 분기

### 실행

```
pnpm dev         # 개발 서버
pnpm build       # 운영 빌드
pnpm start       # 운영 빌드 실행
pnpm lint        # ESLint + FSD 경계 검사
pnpm format      # Prettier 로 정리(format:check 는 검사만)
pnpm test        # Vitest 1회 실행
pnpm test:watch  # watch 모드
pnpm test:e2e    # Playwright — 운영 빌드를 :3217 에 띄워 기기 5종(설치된 Chrome 사용)
pnpm typecheck   # next typegen(라우트 타입) + tsc --noEmit
```

- 패키지 매니저는 **pnpm 만** 쓴다. `npm` · `yarn` 으로 설치하지 않는다. `pnpm-lock.yaml` 을 커밋한다. 새 패키지는 버전을 정확히 고정한다(`pnpm add -E`).
- 휴대폰에서 개발 서버에 붙어 보려면 같은 와이파이에서 `pnpm dev --hostname 0.0.0.0`.

### 구현 완료 후 필수 프로세스

1. `pnpm test` 통과
2. `pnpm typecheck` 통과
3. `pnpm lint` · `pnpm format:check` 통과 (FSD 경계 위반 0)
4. 화면 · 대화 흐름을 건드렸으면 `pnpm test:e2e` 통과
5. 화면을 바꿨으면 위 「지원 기기」 목록에서 스크린샷 확인
6. 시스템 프롬프트를 바꿨으면 PLAN 6.3 예시 · 위기 문장으로 직접 돌려 본 결과 보고
7. 결정이 바뀌었으면 PLAN.md, 토큰 · 부품을 바꿨으면 DESIGN_SYSTEM.md 갱신
8. **카테고리별로 파편화하여** 커밋

못 한 단계가 있으면 못 했다고 보고한다. CI([.github/workflows/ci.yml](.github/workflows/ci.yml))가 `dev` · `main` 푸시와 PR 마다 1–4 를 다시 돌린다.

---

## 커밋 파편화 규칙

같은 작업이라도 성격이 다르면 **별도 커밋**으로 쪼갠다. 한 커밋에 `feat` + `style` + `test` 를 섞지 않는다.
메시지는 **영어 소문자 타입 + 한글 설명** 한 줄로 쓴다. 예: `feat: 위기 안내 카드 추가`, `fix: 키보드 위 입력창 위치 보정`.

- `feat:` 새 기능 추가
- `refactor:` 기능 변경 없이 구조 개선
- `style:` UI/스타일/포매팅 변경
- `fix:` 버그 수정
- `test:` 테스트 추가/수정
- `chore:` 빌드/설정 등 잡일
- `ci:` CI · 배포 설정
- `docs:` 문서 변경 (PLAN.md 포함)

메시지는 **staged 된 파일만** 설명한다.

## 코딩 스타일

- TypeScript strict, React 19. 포매팅은 Prettier([.prettierrc.json](.prettierrc.json): 작은따옴표 · 100자 · trailing comma · Tailwind 클래스 정렬).
- 컴포넌트는 default export, 그 외는 named export.
- 컴포넌트 파일은 PascalCase, 그 외 ts 파일은 camelCase, 라우트 폴더는 kebab-case.
- `@/*` path alias 를 쓴다. 슬라이스 외부 import 는 항상 public API 까지만.
- UI 와 로직을 나눈다. 화면 문구 · 버튼 상태를 정하는 분기는 `model/` 의 순수 함수로 뺀다.
- 의미 없는 숫자를 그대로 두지 않는다(입력 길이, 턴 수, 상담 번호 등은 이름 붙인 상수로).
- 🔴 스타일은 Tailwind CSS v4 + [디자인 시스템 토큰](docs/DESIGN_SYSTEM.md)(= Figma 변수)으로만 쓴다. 색은 절대 직접 쓰지 않는다.
  한 곳에서만 쓰는 화면 높이 기반 기하 값만 arbitrary 값(`h-[min(168px,21dvh)]`)을 허용한다.
- 클래스 조건부 결합은 `@/shared/lib` 의 `cx` 를 쓴다.
- 폰트: UI · 본문은 Pretendard Variable 동적 서브셋(`src/shared/assets/fonts/pretendard`, `globals.css` 에서 불러온다. npm `pretendard` 는 2023년 이후 업데이트가 없어 설치하지 않는다), 감성 제목 · 인용은 Noto Serif KR(`next/font/google`).
- 새 패키지를 넣을 때 pnpm 의 최소 출시 경과 기간(`minimumReleaseAge`)에 걸리면 예외를 두지 말고 그 전 버전을 쓴다.
- 🔴 화면 공통 부품을 쓴다(`shared/ui`). 화면마다 따로 만들면 모양과 동작이 다시 갈라진다. 새 부품은 DESIGN_SYSTEM.md 6장에 적는다.
- 🔴 **앱 화면 문구(버튼 · 안내 · 오류)는 존댓말 `~해요` 체**로, 무엇을 하면 되는지 말한다. 반말은 AI 답변(PLAN 6.1)에만 쓴다.
  상태 안내는 `role="status"`, 오류는 `role="alert"`.

### shadcn/ui 예외 (도입할 때)

- shadcn 컴포넌트는 `src/shared/ui/shadcn/` 에 **격리**해 둔다.
- 이 폴더 안은 shadcn 기본 컨벤션(**소문자 파일명 + named export**)을 그대로 둔다 — `shadcn add` 로 재생성하기 위함이다.
- 색 · 라운드는 `globals.css` 의 토큰을 통해 따른다. shadcn 변수 값을 직접 바꾸지 말고 매핑을 고친다.
- 아이콘은 Figma 아이콘 세트(`shared/ui` 의 `Icon`)를 쓴다. 새 아이콘은 Figma `Icon/*` 를 SVG 로 내보내 추가한다.

## 브랜치

🔴 **작업 · 커밋 · 푸시는 `dev` 에서 한다**(큰 작업은 `dev` 에서 가지를 친다). `main` 은 운영 배포 지점이다 —
`main` 에 직접 커밋 · 푸시하지 않는다. `main` 반영은 PR 로 한다.
