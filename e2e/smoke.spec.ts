import { expect, test } from '@playwright/test';

test.describe('앱 기본 화면', () => {
  test('로그인 화면과 접근성 기본 요소가 보인다', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: '퀴즈 아레나' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Google 계정으로 시작하기' })).toBeVisible();
    await expect(page.getByRole('link', { name: '본문으로 건너뛰기' })).toBeAttached();
    await expect(page.locator('main#main-content')).toHaveCount(1);
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.json');
  });

  test('PWA 매니페스트를 제공한다', async ({ request }) => {
    const response = await request.get('/manifest.json');
    expect(response.ok()).toBe(true);
    const manifest = (await response.json()) as { name?: string; display?: string };
    expect(manifest.name).toBe('퀴즈 아레나');
    expect(manifest.display).toBe('standalone');
  });

  test('오프라인 배너는 온라인일 때 보이지 않는다', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('alert').filter({ hasText: '인터넷 연결이 끊어졌어요' })).toHaveCount(0);
  });
});
