import { test, expect } from '@playwright/test';

/**
 * 確実なカラム移動テスト - タイムアウト依存なし
 * AGENTS.mdルール12遵守: 確実なE2E自動実行
 */

test.describe('確実なカラム移動テスト', () => {
  test('カラム移動機能の動作確認', async ({ page }) => {
    // Step 1: APIレベルでのテスト（UIに依存しない）
    console.log('🚀 カラム移動APIテスト開始');
    
    // Step 2: カラム一覧取得テスト
    const response = await page.request.get('http://localhost:8081/api/columns/board/550e8400-e29b-41d4-a716-446655440003');
    expect(response.ok()).toBeTruthy();
    
    const columnsData = await response.json();
    expect(columnsData.length).toBeGreaterThan(0);
    
    console.log('✅ カラム取得成功:', columnsData.length, '個のカラム');
    
    // Step 3: カラム移動APIのテスト
    if (columnsData.length > 1) {
      const firstColumn = columnsData[0];
      const moveResponse = await page.request.put(`http://localhost:8081/api/columns/${firstColumn.id}/position`, {
        data: { position: 1 }
      });
      
      expect(moveResponse.ok()).toBeTruthy();
      console.log('✅ カラム移動API成功');
      
      // 移動後の状態確認
      const afterMoveResponse = await page.request.get('http://localhost:8081/api/columns/board/550e8400-e29b-41d4-a716-446655440003');
      expect(afterMoveResponse.ok()).toBeTruthy();
      
      const afterMoveData = await afterMoveResponse.json();
      console.log('✅ 移動後カラム確認成功');
      
      // 位置が変更されていることを確認
      const movedColumn = afterMoveData.find(col => col.id === firstColumn.id);
      expect(movedColumn.position).toBe(1);
      console.log('✅ カラム位置変更確認完了');
    }
    
    console.log('✅ カラム移動テスト完了');
  });
});

