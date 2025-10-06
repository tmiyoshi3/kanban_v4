import { test, expect } from '@playwright/test';

/**
 * ボード構造デバッグテスト
 * ページの実際のHTML構造を確認
 */

test.describe('ボード構造デバッグ', () => {
  test('ページ構造の詳細確認', async ({ page }) => {
    // 既存のボードに直接アクセス
    await page.goto('/board/550e8400-e29b-41d4-a716-446655440003');
    await page.waitForLoadState('networkidle');
    
    // ページが正常に表示されるまで待機
    await expect(page.locator('[data-testid="board-title"]')).toBeVisible({ timeout: 10000 });
    
    // ページの全体構造を出力
    const pageContent = await page.content();
    console.log('📄 ページHTML構造の一部:');
    console.log(pageContent.substring(0, 2000));
    
    // data-testid属性を持つ要素を全て検索
    const testIdElements = await page.locator('[data-testid]').all();
    console.log(`🔍 data-testid要素数: ${testIdElements.length}`);
    
    for (const element of testIdElements) {
      const testId = await element.getAttribute('data-testid');
      const tagName = await element.evaluate(el => el.tagName);
      const isVisible = await element.isVisible();
      console.log(`  - ${testId}: ${tagName} (visible: ${isVisible})`);
    }
    
    // カラム要素の確認
    const columns = page.locator('[data-testid="column"]');
    const columnCount = await columns.count();
    console.log(`📋 カラム数: ${columnCount}`);
    
    // カード追加ボタンの詳細確認
    const addCardButtons = page.locator('[data-testid="add-card-button"]');
    const buttonCount = await addCardButtons.count();
    console.log(`➕ カード追加ボタン数: ${buttonCount}`);
    
    if (buttonCount > 0) {
      for (let i = 0; i < buttonCount; i++) {
        const button = addCardButtons.nth(i);
        const isVisible = await button.isVisible();
        const text = await button.textContent();
        console.log(`  - ボタン${i + 1}: visible=${isVisible}, text="${text}"`);
      }
    }
  });
});

