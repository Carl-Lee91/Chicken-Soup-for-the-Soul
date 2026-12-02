import { defineConfig, devices } from '@playwright/test';

const PORT = 3217; // 다른 프로젝트가 흔히 쓰는 3000 · 3100 과 겹치지 않게
const CI = !!process.env.CI;

// 확인 기기 — CLAUDE.md 「지원 기기」 표와 같게 유지한다. 모두 Chromium 에뮬레이션이다(실기기 결과를 대신하지 않는다).
const DEVICES = [
  {
    name: 'galaxy-s24',
    viewport: { width: 360, height: 780 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  },
  {
    name: 'iphone-15',
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  },
  {
    name: 'fold-7-open',
    viewport: { width: 984, height: 1016 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  {
    name: 'ipad-pro-11',
    viewport: { width: 834, height: 1194 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  {
    name: 'desktop',
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
  },
];

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // 로컬은 설치된 Chrome 을 쓴다(브라우저를 따로 받지 않는다). CI 는 playwright install 로 받은 Chromium.
    channel: CI ? undefined : 'chrome',
    trace: 'on-first-retry',
  },
  projects: DEVICES.map(({ name, ...device }) => ({
    name,
    use: { ...devices['Desktop Chrome'], ...device },
  })),
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !CI,
    // 실제 AI 를 부르지 않는다 — 고정 답을 흘려보내는 가짜 어댑터(shared/api/fakeAi.ts)
    env: { E2E_FAKE_AI: '1' },
    timeout: 180_000,
  },
});
