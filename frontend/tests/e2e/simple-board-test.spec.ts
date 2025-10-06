import { test, expect } from '@playwright/test';

/**
 * 簡単なボード表示テスト
 * 既存のボードを使用してテスト
 */

test.describe('簡単なボード表示テスト', () => {
  test('既存ボードの表示確認', async ({ page }) => {
    // 既存のボードに直接アクセス
    await page.goto('/board/550e8400-e29b-41d4-a716-446655440003');
    await page.waitForLoadState('networkidle');
    
    // ページが正常に表示されることを確認（data-testidを使用）
    await expect(page.locator('[data-testid="board-title"]')).toBeVisible({ timeout: 10000 });
    
    // カラムが表示されることを確認
    await expect(page.locator('text=バックログ')).toBeVisible();
    await expect(page.locator('text=開発中')).toBeVisible();
    await expect(page.locator('text=完了')).toBeVisible();
    
    console.log('✅ ボード表示テスト成功');
  });

  test('カード追加ボタンの存在確認', async ({ page }) => {
    // 既存のボードに直接アクセス
    await page.goto('/board/550e8400-e29b-41d4-a716-446655440003');
    await page.waitForLoadState('networkidle');
    
    // ページが正常に表示されるまで待機（data-testidを使用）
    await expect(page.locator('[data-testid="board-title"]')).toBeVisible({ timeout: 10000 });
    
    // カード追加ボタンが存在することを確認
    const addCardButtons = page.locator('[data-testid="add-card-button"]');
    await expect(addCardButtons.first()).toBeVisible({ timeout: 5000 });
    
    console.log('✅ カード追加ボタン確認テスト成功');
  });
});
