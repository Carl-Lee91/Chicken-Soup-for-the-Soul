import { expect, test } from '@playwright/test';

import { expectNoHorizontalScroll } from './helpers';

test('ONB-01: 시작 화면이 한국어로 뜨고 이용 안내 · 109 를 보여 준다', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('한 그릇 끓여 드릴게요');
  await expect(page.getByRole('region', { name: '시작하기 전에' })).toContainText(
    '대화는 저장하지 않아요',
  );
  await expect(page.getByRole('link', { name: /109/ })).toHaveAttribute('href', 'tel:109');
  await expectNoHorizontalScroll(page);
});

test('ONB-01 → CHT-01: 이야기 시작하기로 빈 대화에 들어간다', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: '이야기 시작하기' }).click();
  await expect(page).toHaveURL(/\/chat\/?$/);
  await expect(page.getByRole('heading', { name: '무슨 일이 있었어요?' })).toBeVisible();
  await expect(page.getByRole('button', { name: '보내기' })).toBeDisabled();
  await expectNoHorizontalScroll(page);
});

test('INF-01: 서비스 안내에 무료 등급 고지와 상담 전화가 있다', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: '대화와 개인정보' })).toBeVisible();
  await expect(page.getByText(/Google 이 서비스 개선에 쓰고 사람이 읽을 수 있어요/)).toBeVisible();
  await expect(page.getByRole('link', { name: /1577-0199/ })).toHaveAttribute(
    'href',
    'tel:15770199',
  );
  await expectNoHorizontalScroll(page);
});
