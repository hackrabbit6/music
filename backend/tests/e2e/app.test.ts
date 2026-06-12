import { test, expect } from '@playwright/test';

test.describe('Music Generator E2E', () => {
  test('should load the main page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('nav')).toContainText('生成');
    await expect(page.locator('nav')).toContainText('歌词');
    await expect(page.locator('nav')).toContainText('音乐库');
    await expect(page.locator('nav')).toContainText('历史');
  });

  test('should navigate between tabs', async ({ page }) => {
    await page.goto('/');

    await page.click('button:has-text("歌词")');
    await expect(page.locator('h2:has-text("歌词生成")')).toBeVisible();

    await page.click('button:has-text("音乐库")');
    await expect(page.locator('h2:has-text("音乐库")')).toBeVisible();

    await page.click('button:has-text("历史")');
    await expect(page.locator('h2:has-text("生成历史")')).toBeVisible();
  });

  test('should open settings modal', async ({ page }) => {
    await page.goto('/');
    await page.click('button:has-text("⚙ 设置")');
    await expect(page.locator('h2:has-text("设置")')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should show validation error without API key', async ({ page }) => {
    await page.goto('/');
    await page.click('button:has-text("歌词")');
    await page.fill('textarea', 'A love song about the ocean');
    await page.click('button:has-text("生成歌词")');
    await expect(page.locator('text=请先设置 API Key')).toBeVisible();
  });
});
