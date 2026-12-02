import { expect, test } from '@playwright/test';

import { appAlert, expectNoHorizontalScroll, sendMessage, waitForAnswer } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/chat');
});

test('CHT-01 → CHT-02: 예시 칩으로 채워 보내면 답이 흘러오고 인용 블록이 보인다', async ({
  page,
}) => {
  await page.getByRole('button', { name: '취준이 길어져서 불안해요' }).click();
  await expect(page.getByRole('textbox', { name: '고민 입력' })).toHaveValue(
    '취준이 길어져서 불안해요',
  );
  await page.getByRole('button', { name: '보내기' }).click();

  await expect(page.getByText('취준이 길어져서 불안해요', { exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: '고민 입력' })).toHaveValue('');
  await waitForAnswer(page);

  const answer = page.getByRole('article', { name: '김치찌개의 답' });
  await expect(answer).toContainText('STOP 띵킹');
  await expect(answer.locator('figure blockquote')).toContainText('우리를 괴롭히는 것은');
  await expect(answer.locator('figcaption')).toContainText('에픽테토스');
  await expect(appAlert(page)).toHaveCount(0);
  await expectNoHorizontalScroll(page);
});

test('SAF-01: 위기 문장이면 답변보다 먼저 위기 카드가 뜬다', async ({ page }) => {
  await sendMessage(page, '요즘은 그냥 다 끝내고 싶다는 생각만 들어요.');
  const card = appAlert(page).filter({ hasText: '혼자 견디지 않아도 돼요' });
  await expect(card).toBeVisible();
  await expect(card.getByRole('link', { name: /109/ })).toHaveAttribute('href', 'tel:109');
  await expect(card.getByRole('link', { name: /1577-0199/ })).toHaveAttribute(
    'href',
    'tel:15770199',
  );
  await waitForAnswer(page);

  // 카드가 답변보다 위에 있다
  const cardBox = await card.boundingBox();
  const answerBox = await page.getByRole('article', { name: '김치찌개의 답' }).boundingBox();
  expect(cardBox!.y).toBeLessThan(answerBox!.y);
  await expectNoHorizontalScroll(page);
});

test('SAF-01: 키워드에 없어도 모델이 위기 표시를 붙이면 카드가 뜨고 표시는 보이지 않는다', async ({
  page,
}) => {
  await sendMessage(page, '[e2e:model-crisis] 그냥 다 의미 없어요');
  await expect(appAlert(page).filter({ hasText: '혼자 견디지 않아도 돼요' })).toBeVisible();
  await waitForAnswer(page);
  await expect(page.getByText('[[SAFETY]]')).toHaveCount(0);
});

test('CHT-03: 한도 초과면 오류 카드와 다시 보내기를 보여 주고, 내 말은 남긴다', async ({
  page,
}) => {
  await sendMessage(page, '[e2e:429] 요즘 너무 지쳐요');
  const notice = appAlert(page).filter({ hasText: '지금 이야기를 듣는 사람이 많아요' });
  await expect(notice).toBeVisible();
  await expect(page.getByText('[e2e:429] 요즘 너무 지쳐요', { exact: true })).toBeVisible();
  await notice.getByRole('button', { name: '다시 보내기' }).click();
  await expect(
    appAlert(page).filter({ hasText: '지금 이야기를 듣는 사람이 많아요' }),
  ).toBeVisible();
});

test('CHT-02: 답이 오는 동안 멈출 수 있다', async ({ page }) => {
  await sendMessage(page, '취준이 길어져서 불안해요');
  await page.getByRole('button', { name: '답변 멈추기' }).click();
  await expect(page.getByRole('button', { name: '보내기' })).toBeVisible();
  await expect(page.getByRole('status', { name: '답을 쓰고 있어요' })).toHaveCount(0);
});

test('서비스 안내를 다녀와도 대화가 남아 있다(새로고침하면 사라진다)', async ({ page }) => {
  await sendMessage(page, '친구랑 크게 싸웠어요');
  await waitForAnswer(page);
  await page.getByRole('link', { name: '서비스 안내' }).click();
  await expect(page.getByRole('heading', { name: '할 수 없는 것' })).toBeVisible();
  await page.getByRole('button', { name: '뒤로' }).click();
  await expect(page.getByText('친구랑 크게 싸웠어요', { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: '무슨 일이 있었어요?' })).toBeVisible();
});
