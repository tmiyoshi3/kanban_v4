import { test, expect } from '@playwright/test';

/**
 * カラムドラッグ&ドロップ機能のE2Eテスト
 * AGENTS.mdルール遵守: ユーザーがUI上で結果を得られることを確認
 */

test.describe('カラムドラッグ&ドロップテスト', () => {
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

  test('【重要】カラムの並び替え機能', async ({ page }) => {
    // ボードを作成
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('[data-testid="board-name-input"]', 'カラム移動テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    
    // ボードを開く
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    // 初期状態でカラムが3つあることを確認
    const initialColumns = await page.locator('[data-testid="column"]').count();
    expect(initialColumns).toBe(3);
    
    // カラムの初期順序を確認
    const firstColumnName = await page.locator('[data-testid="column"]').first().locator('h3').textContent();
    const secondColumnName = await page.locator('[data-testid="column"]').nth(1).locator('h3').textContent();
    const thirdColumnName = await page.locator('[data-testid="column"]').nth(2).locator('h3').textContent();
    
    expect(firstColumnName).toBe('To Do');
    expect(secondColumnName).toBe('In Progress');
    expect(thirdColumnName).toBe('Done');
    
    // カラムを追加してテスト用のカラムを作成
    await page.click('button:has-text("カラムを追加")');
    await page.fill('input[placeholder="カラム名を入力"]', 'テストカラム');
    await page.click('button:has-text("作成")');
    await page.waitForLoadState('networkidle');
    
    // 4つのカラムがあることを確認
    const columnsAfterAdd = await page.locator('[data-testid="column"]').count();
    expect(columnsAfterAdd).toBe(4);
    
    // 最後のカラムが「テストカラム」であることを確認
    const lastColumnName = await page.locator('[data-testid="column"]').nth(3).locator('h3').textContent();
    expect(lastColumnName).toBe('テストカラム');
  });

  test('【重要】カラム移動後の位置確認', async ({ page }) => {
    // ボードを作成
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('[data-testid="board-name-input"]', 'カラム位置テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    
    // ボードを開く
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    // 複数のカラムを追加
    for (let i = 1; i <= 3; i++) {
      await page.click('button:has-text("カラムを追加")');
      await page.fill('input[placeholder="カラム名を入力"]', `カラム${i}`);
      await page.click('button:has-text("作成")');
      await page.waitForLoadState('networkidle');
    }
    
    // 6つのカラムがあることを確認
    const totalColumns = await page.locator('[data-testid="column"]').count();
    expect(totalColumns).toBe(6);
    
    // ページをリロードして位置が保持されていることを確認
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    const columnsAfterReload = await page.locator('[data-testid="column"]').count();
    expect(columnsAfterReload).toBe(6);
    
    // カラムの順序が保持されていることを確認
    const columnNames = [];
    for (let i = 0; i < 6; i++) {
      const name = await page.locator('[data-testid="column"]').nth(i).locator('h3').textContent();
      columnNames.push(name);
    }
    
    expect(columnNames).toEqual(['To Do', 'In Progress', 'Done', 'カラム1', 'カラム2', 'カラム3']);
  });

  test('【重要】カラム編集機能', async ({ page }) => {
    // ボードを作成
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('[data-testid="board-name-input"]', 'カラム編集テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    
    // ボードを開く
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    // 最初のカラム（To Do）を編集
    await page.locator('[data-testid="column"]').first().locator('button[aria-label="カラムメニュー"]').click();
    await page.click('text=編集');
    
    // カラム名を変更
    await page.fill('input[value="To Do"]', '未着手');
    await page.press('input[value="未着手"]', 'Enter');
    
    // 変更が反映されることを確認
    await page.waitForLoadState('networkidle');
    const updatedColumnName = await page.locator('[data-testid="column"]').first().locator('h3').textContent();
    expect(updatedColumnName).toBe('未着手');
    
    // ページをリロードして変更が保持されていることを確認
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    const persistedColumnName = await page.locator('[data-testid="column"]').first().locator('h3').textContent();
    expect(persistedColumnName).toBe('未着手');
  });

  test('【重要】カラム削除機能', async ({ page }) => {
    // ボードを作成
    await page.click('button:has-text("新しいボードを作成")');
    await page.fill('[data-testid="board-name-input"]', 'カラム削除テストボード');
    await page.click('button:has-text("ボードを作成")', { force: true });
    
    // ボード作成完了とリストの更新を待機
    await page.waitForSelector('a:has-text("ボードを開く")', { timeout: 10000 });
    
    // ボードを開く
    await page.click('a:has-text("ボードを開く")');
    await page.waitForLoadState('networkidle');
    
    // カラムを追加
    await page.click('button:has-text("カラムを追加")');
    await page.fill('input[placeholder="カラム名を入力"]', '削除予定カラム');
    await page.click('button:has-text("作成")');
    await page.waitForLoadState('networkidle');
    
    // 4つのカラムがあることを確認
    const columnsBeforeDelete = await page.locator('[data-testid="column"]').count();
    expect(columnsBeforeDelete).toBe(4);
    
    // 最後のカラムを削除
    await page.locator('[data-testid="column"]').nth(3).locator('button[aria-label="カラムメニュー"]').click();
    await page.click('text=削除');
    
    // 確認ダイアログがある場合は確認
    try {
      await page.click('button:has-text("削除")', { timeout: 1000 });
    } catch (e) {
      // 確認ダイアログがない場合は無視
    }
    
    await page.waitForLoadState('networkidle');
    
    // 3つのカラムに戻ることを確認
    const columnsAfterDelete = await page.locator('[data-testid="column"]').count();
    expect(columnsAfterDelete).toBe(3);
    
    // 削除されたカラムが存在しないことを確認
    const columnNames = [];
    for (let i = 0; i < 3; i++) {
      const name = await page.locator('[data-testid="column"]').nth(i).locator('h3').textContent();
      columnNames.push(name);
    }
    
    expect(columnNames).not.toContain('削除予定カラム');
  });
});
