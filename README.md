# 마음을 위한 김치찌개

힘든 마음을 털어놓으면, 심리학과 철학으로 답해 주는 문답 채팅이다. 영어판 이름은 **Mom's Chili for the Mind**(MVP 는 한국어만).
MVP(시작 · 대화 · 위기 안내 · 서비스 안내)가 동작한다. 화면 ID 는 Figma 「00 화면 목록」.

| 문서                                                         | 내용                                    |
| ------------------------------------------------------------ | --------------------------------------- |
| [docs/PLAN.md](docs/PLAN.md)                                 | 기획 — 범위 · 화면 · 말투 · 안전 · 결정 |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)               | 디자인 토큰 · Figma ↔ 코드 대응표       |
| [CLAUDE.md](CLAUDE.md)                                       | 개발 규칙(FSD · TDD · 커밋 · 브랜치)    |
| [Figma](https://www.figma.com/design/SJDM9eO7q09pGLoqLE8z9U) | 디자인 기준                             |

## 시작하기

Node.js 24 · pnpm 11(`package.json` 의 `packageManager`)을 쓴다.

```bash
pnpm install
cp .env.example .env.local   # GEMINI_API_KEY 를 채운다(비어 있어도 실행은 된다)
pnpm dev                     # http://localhost:3000
```

## 명령

| 명령             | 하는 일                                                             |
| ---------------- | ------------------------------------------------------------------- |
| `pnpm dev`       | 개발 서버                                                           |
| `pnpm build`     | 운영 빌드                                                           |
| `pnpm start`     | 운영 빌드 실행                                                      |
| `pnpm lint`      | ESLint + FSD 경계 검사                                              |
| `pnpm format`    | Prettier 로 정리(`format:check` 는 검사만)                          |
| `pnpm typecheck` | 라우트 타입 생성 + TypeScript 검사                                  |
| `pnpm test`      | Vitest(`test:watch` 는 watch 모드)                                  |
| `pnpm test:e2e`  | Playwright — 운영 빌드를 :3217 에 띄워 기기 5종, 설치된 Chrome 사용 |

## 환경변수

| 이름             | 범위      | 설명                                                                |
| ---------------- | --------- | ------------------------------------------------------------------- |
| `GEMINI_API_KEY` | 서버 전용 | Gemini API 키. 없으면 대화 화면이 「설정이 필요해요」 안내를 띄운다 |

서버 전용 값에는 `NEXT_PUBLIC_` 을 붙이지 않는다(붙이면 누구나 볼 수 있는 브라우저 번들에 들어간다).

### Gemini API 키 받기

1. [Google AI Studio](https://aistudio.google.com) 에 Google 계정으로 들어간다.
2. 「Get API key」에서 API 키를 만든다(Google Cloud 프로젝트가 함께 만들어진다).
3. 키를 로컬 `.env.local` 과 Vercel 환경변수(아래 「배포」)에 넣는다. 키는 채팅 · 이슈 · 커밋에 붙이지 않는다.

- **무료 등급**: 결제를 연결하지 않은 프로젝트의 키는 무료 등급으로 쓴다. 쓸 수 있는 모델과 분당 · 하루 한도는 AI Studio 에서
  확인한다. 한도를 넘으면 `429` 가 오고, 화면은 잠시 뒤 다시 보내라고 안내한다.
- 🔴 **무료 등급은 입력과 답변을 Google 이 제품 개선에 쓰고, 사람이 읽을 수 있다.** 그래서 서비스는 이 사실을 알리고
  개인정보 모양의 글자를 가려서 보낸다([PLAN 8절](docs/PLAN.md)). 결제를 연결하면 유료 등급이 되어 비용과 데이터 조건이 바뀐다.

## 배포

Vercel 이 GitHub 저장소에 연결돼 있다.

- `main` → 운영(Production), `dev` → 미리보기(Preview). 푸시하면 자동으로 배포된다.
- 환경변수는 Vercel → 프로젝트 → Settings → Environment Variables 에 Production · Preview 둘 다 넣는다. 넣은 뒤에는 다시 배포해야 반영된다.
- 작업은 `dev` 에서 하고, `main` 반영은 PR 로 한다.

## CI

[.github/workflows/ci.yml](.github/workflows/ci.yml) 이 `dev` · `main` 푸시와 PR 마다 lint · format · typecheck · test · build 와 e2e(기기 5종)를 돌린다.

## 폰트 라이선스

- Pretendard — SIL Open Font License 1.1 ([src/shared/assets/fonts/pretendard/LICENSE.txt](src/shared/assets/fonts/pretendard/LICENSE.txt))
- Noto Serif KR — SIL Open Font License 1.1 (Google Fonts, `next/font/google`)
