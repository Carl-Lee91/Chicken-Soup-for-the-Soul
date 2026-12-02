import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import boundaries from 'eslint-plugin-boundaries';
import prettier from 'eslint-config-prettier/flat';

// FSD 레이어 — 위에서 아래로만 import 할 수 있다(CLAUDE.md 「아키텍처」).
// app → views → widgets → features → entities → shared
const LOWER = {
  app: ['views', 'widgets', 'features', 'entities', 'shared'],
  views: ['widgets', 'features', 'entities', 'shared'],
  widgets: ['features', 'entities', 'shared'],
  features: ['entities', 'shared'],
  entities: ['shared'],
};
// 슬라이스 밖에서는 public API 로만 들어온다.
const PUBLIC_API = ['index.ts', 'index.tsx', 'server.ts', 'browser.ts'];

const fsd = {
  files: ['src/**/*.{ts,tsx}'],
  plugins: { boundaries },
  settings: {
    'boundaries/elements': [
      { type: 'app', pattern: 'src/app' },
      { type: 'views', pattern: 'src/views/*', capture: ['slice'] },
      { type: 'widgets', pattern: 'src/widgets/*', capture: ['slice'] },
      { type: 'features', pattern: 'src/features/*', capture: ['slice'] },
      { type: 'entities', pattern: 'src/entities/*', capture: ['slice'] },
      { type: 'shared', pattern: 'src/shared/*', capture: ['segment'] },
    ],
  },
  rules: {
    'boundaries/dependencies': [
      2,
      {
        default: 'disallow',
        policies: [
          // 같은 슬라이스 안에서는 자유롭게(상대 경로)
          { allow: { dependency: { relationship: { to: 'internal' } } } },
          // 아래 레이어로만, 그리고 public API 로만
          ...Object.entries(LOWER).map(([from, to]) => ({
            from: { element: { type: from } },
            allow: { to: { element: { types: to, fileInternalPath: PUBLIC_API } } },
          })),
          // shared 는 세그먼트끼리 가져다 쓸 수 있다(shared/ui → shared/lib)
          {
            from: { element: { type: 'shared' } },
            allow: { to: { element: { type: 'shared', fileInternalPath: PUBLIC_API } } },
          },
          // entities 끼리는 타입만
          {
            from: { element: { type: 'entities' } },
            allow: {
              to: { element: { type: 'entities', fileInternalPath: PUBLIC_API } },
              dependency: { kind: 'type' },
            },
          },
        ],
        message:
          'FSD 경계 위반: {{ from.element.type }} → {{ to.element.type }}. 아래 레이어의 public API(index.ts · server.ts)로만 가져온다(CLAUDE.md 「아키텍처」).',
      },
    ],
    // 어느 레이어에도 속하지 않는 파일(src/ 바로 아래 등)을 막는다.
    // proxy.ts 처럼 Next.js 가 src/ 바로 아래를 요구하는 파일이 필요해지면 'boundaries/files' 로 분류해 예외를 둔다.
    'boundaries/no-unknown-files': 2,
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  fsd,
  // 서식 규칙은 Prettier 가 맡는다 — 겹치는 ESLint 규칙을 끈다(맨 뒤에 둔다).
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
]);

export default eslintConfig;
