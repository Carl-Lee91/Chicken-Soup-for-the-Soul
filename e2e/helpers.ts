import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** 앱의 알림(role=alert)만. Next.js 의 경로 안내 요소도 role=alert 라서 <main> 안으로 좁힌다. */
export function appAlert(page: Page) {
  return page.locator('main').getByRole('alert');
}

/** 가로 스크롤이 없는지(넘침 검사). */
export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

export async function sendMessage(page: Page, text: string) {
  await page.getByRole('textbox', { name: '고민 입력' }).fill(text);
  await page.getByRole('button', { name: '보내기' }).click();
}

/** 답이 다 올 때까지(멈춤 버튼이 보내기로 돌아올 때까지) 기다린다. */
export async function waitForAnswer(page: Page) {
  await expect(page.getByRole('button', { name: '답변 멈추기' })).toBeHidden({ timeout: 15_000 });
}
