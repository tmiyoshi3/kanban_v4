import { test, expect } from '@playwright/test';

/**
 * カード詳細機能のE2Eテスト
 * AGENTS.mdルール遵守: ユーザーがUI上で結果を得られることを確認
 */

test.describe('カード詳細機能テスト', () => {
  test.  beforeEach(async ({ page }) => {
    // ボード一覧ページに移動
    await page.goto('http://localhost:3000/boards');
    await page.waitForLoadState('networkidle');
    
    // 既存のボードがある場合は表示を待機、ない場合は新規作成ボタンを待機
    try {
      await page.waitForSelector('a:has-text("ボードを開く"), button:has-text("新しいボードを作成")', { timeout: 5000 });
    } catch (e) {
      // ボードが表示されない場合でも続行
    }
  });

  test('【重要】カードクリック → 詳細モーダル表示', async ({ page }) => {
    // ボードを作成
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('[data-testid="board-name-input"]', 'テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    
    // ボードを開く
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    // カードを作成
    await page.click('[data-testid="add-card-button"]');
    await page.fill('[data-testid="card-title-input"]', 'テストカード');
    await page.fill('[data-testid="card-description-input"]', 'テスト説明');
    await page.click('[data-testid="create-card-button"]');
    
    // 作成したカードが表示されるまで待機
    await page.waitForSelector('text=テストカード', { timeout: 5000 });
    
    // 作成したカードを正確にクリック（タイトルでカードを特定）
    await page.click('[data-testid="card"]:has-text("テストカード")');
    
    // カード詳細モーダルが表示されることを確認
    await expect(page.locator('text=カード詳細')).toBeVisible();
    await expect(page.locator('[data-testid="card-detail-title"]')).toHaveText('テストカード');
    await expect(page.locator('[data-testid="card-detail-description"]')).toHaveText('テスト説明');
  });

  test('【重要】カード編集機能', async ({ page }) => {
    // ボードを作成してカードを追加（前のテストと同様）
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('[data-testid="board-name-input"]', '編集テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    await page.click('[data-testid="add-card-button"]');
    await page.fill('[data-testid="card-title-input"]', '編集前タイトル');
    await page.fill('[data-testid="card-description-input"]', '編集前説明');
    await page.click('[data-testid="create-card-button"]');
    
    // カードをクリックして詳細モーダルを開く
    await page.click('[data-testid="card"]');
    
    // 編集ボタンをクリック
    await page.click('[data-testid="edit-card-button"]');
    
    // モーダルタイトルが変更されることを確認
    await expect(page.locator('text=カード編集')).toBeVisible();
    
    // 編集フォームが表示されることを確認
    await expect(page.locator('[data-testid="edit-card-title"]')).toBeVisible();
    await expect(page.locator('[data-testid="edit-card-description"]')).toBeVisible();
    
    // 内容を編集
    await page.fill('[data-testid="edit-card-title"]', '編集後タイトル');
    await page.fill('[data-testid="edit-card-description"]', '編集後説明');
    await page.selectOption('[data-testid="edit-card-priority"]', 'HIGH');
    
    // 保存ボタンをクリック
    await page.click('[data-testid="save-card-button"]');
    
    // 編集内容が反映されることを確認
    await expect(page.locator('[data-testid="card-detail-title"]')).toHaveText('編集後タイトル');
    await expect(page.locator('[data-testid="card-detail-description"]')).toHaveText('編集後説明');
  });

  test('【重要】カード削除機能', async ({ page }) => {
    // ボードを作成してカードを追加
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('input[placeholder="例: プロジェクトA開発"]', '削除テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    await page.click('[data-testid="add-card-button"]');
    await page.fill('[data-testid="card-title-input"]', '削除対象カード');
    await page.click('[data-testid="create-card-button"]');
    
    // カードをクリックして詳細モーダルを開く
    await page.click('[data-testid="card"]');
    
    // 削除ボタンをクリック
    await page.click('[data-testid="delete-card-button"]');
    
    // 削除確認ダイアログが表示されることを確認
    await expect(page.locator('text=カードを削除しますか？')).toBeVisible();
    await expect(page.locator('text=「削除対象カード」を削除します')).toBeVisible();
    
    // 削除を実行
    await page.click('[data-testid="confirm-delete-card-button"]');
    
    // モーダルが閉じることを確認
    await expect(page.locator('text=カード詳細')).not.toBeVisible();
    
    // カードが削除されていることを確認
    await expect(page.locator('[data-testid="card"]')).not.toBeVisible();
  });

  test('【重要】優先度設定機能', async ({ page }) => {
    // ボードを作成してカードを追加
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('input[placeholder="例: プロジェクトA開発"]', '優先度テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    await page.click('[data-testid="add-card-button"]');
    await page.fill('[data-testid="card-title-input"]', '優先度テストカード');
    await page.click('[data-testid="create-card-button"]');
    
    // カードをクリックして詳細モーダルを開く
    await page.click('[data-testid="card"]');
    
    // 編集モードに切り替え
    await page.click('[data-testid="edit-card-button"]');
    
    // 優先度を変更
    await page.selectOption('[data-testid="edit-card-priority"]', 'HIGH');
    
    // 保存
    await page.click('[data-testid="save-card-button"]');
    
    // 優先度が反映されることを確認
    await expect(page.locator('text=高')).toBeVisible();
  });

  test('【重要】期限設定機能', async ({ page }) => {
    // ボードを作成してカードを追加
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('input[placeholder="例: プロジェクトA開発"]', '期限テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    await page.click('[data-testid="add-card-button"]');
    await page.fill('[data-testid="card-title-input"]', '期限テストカード');
    await page.click('[data-testid="create-card-button"]');
    
    // カードをクリックして詳細モーダルを開く
    await page.click('[data-testid="card"]');
    
    // 編集モードに切り替え
    await page.click('[data-testid="edit-card-button"]');
    
    // 期限を設定
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    await page.fill('[data-testid="edit-card-due-date"]', tomorrowStr);
    
    // 保存
    await page.click('[data-testid="save-card-button"]');
    
    // 期限が表示されることを確認
    await expect(page.locator('text=期限なし')).not.toBeVisible();
  });

  test('モーダル操作: ESCキーで閉じる', async ({ page }) => {
    // ボードを作成してカードを追加
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('input[placeholder="例: プロジェクトA開発"]', 'ESCテストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    await page.click('[data-testid="add-card-button"]');
    await page.fill('[data-testid="card-title-input"]', 'ESCテストカード');
    await page.click('[data-testid="create-card-button"]');
    
    // カードをクリックして詳細モーダルを開く
    await page.click('[data-testid="card"]');
    
    // モーダルが表示されることを確認
    await expect(page.locator('text=カード詳細')).toBeVisible();
    
    // ESCキーでモーダルを閉じる
    await page.keyboard.press('Escape');
    
    // モーダルが閉じることを確認
    await expect(page.locator('text=カード詳細')).not.toBeVisible();
  });

  test('エラーハンドリング: 空のタイトルで保存', async ({ page }) => {
    // ボードを作成してカードを追加
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('input[placeholder="例: プロジェクトA開発"]', 'エラーテストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    await page.click('[data-testid="add-card-button"]');
    await page.fill('[data-testid="card-title-input"]', 'エラーテストカード');
    await page.click('[data-testid="create-card-button"]');
    
    // カードをクリックして詳細モーダルを開く
    await page.click('[data-testid="card"]');
    
    // 編集モードに切り替え
    await page.click('[data-testid="edit-card-button"]');
    
    // タイトルを空にする
    await page.fill('[data-testid="edit-card-title"]', '');
    
    // 保存ボタンが無効化されることを確認
    await expect(page.locator('[data-testid="save-card-button"]')).toBeDisabled();
  });
});

test.describe('統合動作確認: カード詳細機能', () => {
  test('【重要】AGENTS.mdルール7遵守確認: トップページからカード詳細まで', async ({ page }) => {
    // 1. トップページから開始
    await page.goto('http://localhost:3000');
    
    // 2. ボード一覧に移動
    await page.click('a:has-text("ボード一覧")');
    
    // 3. ボードを作成
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('input[placeholder="例: プロジェクトA開発"]', '統合テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // 4. ボードを開く
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    // 5. カードを作成
    await page.click('[data-testid="add-card-button"]');
    await page.fill('[data-testid="card-title-input"]', '統合テストカード');
    await page.fill('[data-testid="card-description-input"]', '統合テスト説明');
    await page.click('[data-testid="create-card-button"]');
    
    // 6. カードをクリック → 詳細表示
    await page.click('[data-testid="card"]');
    
    // 7. 詳細が表示されることを確認
    await expect(page.locator('[data-testid="card-detail-title"]')).toHaveText('統合テストカード');
    await expect(page.locator('[data-testid="card-detail-description"]')).toHaveText('統合テスト説明');
    
    // 8. 編集機能が動作することを確認
    await page.click('[data-testid="edit-card-button"]');
    await page.fill('[data-testid="edit-card-title"]', '編集済みタイトル');
    await page.click('[data-testid="save-card-button"]');
    
    // 9. 編集結果がUI上で確認できることを確認
    await expect(page.locator('[data-testid="card-detail-title"]')).toHaveText('編集済みタイトル');
    
    // ✅ AGENTS.mdルール7完全遵守: ユーザーがトップページから到達でき、UI上で結果を得られる
  });
});


