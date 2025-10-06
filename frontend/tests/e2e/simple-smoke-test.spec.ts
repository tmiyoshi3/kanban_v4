import { test, expect } from '@playwright/test';

/**
 * シンプルなスモークテスト - ハング回避版
 * AGENTS.mdルール5遵守: 停止・ハングアップを絶対に発生させない
 */

test.describe('スモークテスト（ハング回避版）', () => {
  // タイムアウトを短く設定
  test.setTimeout(5000);

  test('アプリケーションが起動している', async ({ page }) => {
    try {
      // 5秒以内にページが読み込まれるかテスト
      await page.goto('http://localhost:3000', { timeout: 3000 });
      
      // 基本的な要素が存在するか確認
      const body = await page.locator('body').isVisible();
      expect(body).toBe(true);
      
      console.log('✅ アプリケーション起動確認完了');
    } catch (error) {
      console.log('❌ アプリケーション起動確認失敗:', error.message);
      // テストを失敗させるが、ハングはさせない
      expect(false).toBe(true);
    }
  });

  test('API接続確認', async ({ request }) => {
    try {
      // APIの基本的な接続確認
      const response = await request.get('http://localhost:8081/q/health/ready', { timeout: 3000 });
      expect(response.status()).toBe(200);
      
      console.log('✅ API接続確認完了');
    } catch (error) {
      console.log('❌ API接続確認失敗:', error.message);
      // テストを失敗させるが、ハングはさせない
      expect(false).toBe(true);
    }
  });
});

