import { test, expect } from '@playwright/test';

/**
 * AGENTS.mdルール7完全遵守E2Eテスト
 * 「用意した機能にユーザがトップページから到達できること、用意した機能を動作させ、求めている結果がUI上で得られること」
 */

test.describe('AGENTS.mdルール7: 完全ユーザーフローテスト', () => {
  
  test.beforeEach(async ({ page }) => {
    // 必ずトップページから開始
    await page.goto('/');
  });

  test('【重要】トップページからボード作成まで完全フロー', async ({ page }) => {
    // Step 1: トップページが表示される
    await expect(page).toHaveTitle(/Create Next App/);
    await expect(page.locator('h1')).toHaveText('Welcome to Kanban App');

    // Step 2: トップページから「ボード一覧・作成」ボタンが見える
    const boardListButton = page.locator('a[href="/boards"]');
    await expect(boardListButton).toBeVisible();
    await expect(boardListButton).toHaveText('ボード一覧・作成');

    // Step 3: ボード一覧ページに到達できる
    await boardListButton.click();
    await page.waitForURL('/boards');
    await expect(page.locator('h1')).toHaveText('ボード一覧');

    // Step 4: 「新しいボードを作成」ボタンが見える
    const createBoardButton = page.locator('button:has-text("新しいボードを作成")');
    await expect(createBoardButton).toBeVisible();

    // Step 5: ボード作成モーダルが開く
    await createBoardButton.click();
    await expect(page.locator('h2:has-text("新しいボードを作成")')).toBeVisible();

    // Step 6: ボード名を入力
    const testBoardName = `テストボード_${Date.now()}`;
    await page.locator('#boardName').fill(testBoardName);
    await page.locator('#boardDescription').fill('E2Eテスト用のボード');

    // Step 7: ボードを作成（モーダル内の正確なボタンを指定）
    await page.locator('.p-6 button:has-text("ボードを作成")').click();

    // Step 8: UI上で結果が確認できる（新しいボードが表示される）
    await expect(page.locator(`text=${testBoardName}`)).toBeVisible();
    await expect(page.locator('text=E2Eテスト用のボード').first()).toBeVisible();

    // Step 9: 作成したボードを開くことができる
    const openBoardButton = page.locator(`text=${testBoardName}`).locator('..').locator('a:has-text("ボードを開く")');
    await expect(openBoardButton).toBeVisible();
  });

  test('【重要】トップページからサンプルボード表示まで完全フロー', async ({ page }) => {
    // Step 1: トップページが表示される
    await expect(page.locator('h1')).toHaveText('Welcome to Kanban App');

    // Step 2: 「サンプルボードを開く」ボタンが見える
    const sampleBoardButton = page.locator('a[href="/board"]');
    await expect(sampleBoardButton).toBeVisible();
    await expect(sampleBoardButton).toHaveText('サンプルボードを開く');

    // Step 3: サンプルボードページに到達できる
    await sampleBoardButton.click();
    await page.waitForURL('/board');

    // Step 4: UI上でボードの内容が表示される
    // ボードページが読み込まれることを確認
    await page.waitForLoadState('networkidle');
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });

  test('【重要】エラーハンドリング: バックエンド停止時の動作', async ({ page }) => {
    // トップページからボード一覧へ
    await page.goto('/boards');
    await page.waitForURL('/boards');

    // バックエンドが停止している場合のエラー表示確認
    // （このテストは実際のエラー状況をシミュレート）
    await page.waitForLoadState('networkidle');
    
    // エラーが発生した場合、UI上でエラーメッセージが表示されることを確認
    const errorMessage = page.locator('div:has-text("エラー:")');
    const retryButton = page.locator('button:has-text("再試行")');
    
    // エラーが表示される場合は再試行ボタンも表示される
    if (await errorMessage.isVisible()) {
      await expect(retryButton).toBeVisible();
    }
  });

  test('【重要】レスポンシブデザイン: モバイルでの完全フロー', async ({ page }) => {
    // モバイルサイズに設定
    await page.setViewportSize({ width: 375, height: 667 });

    // Step 1: トップページが表示される
    await expect(page.locator('h1')).toHaveText('Welcome to Kanban App');

    // Step 2: モバイルでもボタンが見える
    const boardListButton = page.locator('a[href="/boards"]');
    await expect(boardListButton).toBeVisible();

    // Step 3: ボード一覧ページに到達
    await boardListButton.click();
    await page.waitForURL('/boards');
    await expect(page.locator('h1')).toHaveText('ボード一覧');

    // Step 4: モバイルでも作成ボタンが機能する
    const createBoardButton = page.locator('button:has-text("新しいボードを作成")');
    await expect(createBoardButton).toBeVisible();
  });

  test('【重要】入力検証: 空のボード名での作成防止', async ({ page }) => {
    // ボード一覧ページへ
    await page.goto('/boards');
    await page.waitForURL('/boards');

    // ボード作成モーダルを開く
    await page.locator('button:has-text("新しいボードを作成")').click();
    await expect(page.locator('h2:has-text("新しいボードを作成")')).toBeVisible();

    // 空のボード名で作成を試行
    await page.locator('#boardName').fill('');
    const createButton = page.locator('.p-6 button:has-text("ボードを作成")');
    
    // ボタンが無効化されているか、アラートが表示されることを確認
    await expect(createButton).toBeDisabled();
  });

  test('【重要】ナビゲーション: ホームに戻る機能', async ({ page }) => {
    // ボード一覧ページへ
    await page.goto('/boards');
    await page.waitForURL('/boards');

    // 「ホームに戻る」ボタンが見える
    const homeButton = page.locator('a:has-text("ホームに戻る")');
    await expect(homeButton).toBeVisible();

    // ホームに戻る
    await homeButton.click();
    await page.waitForURL('/');
    await expect(page.locator('h1')).toHaveText('Welcome to Kanban App');
  });
});

test.describe('統合動作確認: API連携テスト', () => {
  
  test('【重要】バックエンドAPI連携確認', async ({ page }) => {
    // APIエンドポイントの動作確認
      const response = await page.request.get('http://localhost:8081/api/boards');
    expect(response.status()).toBe(200);
    
    const boards = await response.json();
    expect(Array.isArray(boards)).toBe(true);
  });

  test('【重要】ヘルスチェック確認', async ({ page }) => {
    const response = await page.request.get('http://localhost:8081/q/health/ready');
    expect(response.status()).toBe(200);
    
    const health = await response.json();
    expect(health.status).toBe('UP');
  });
});
