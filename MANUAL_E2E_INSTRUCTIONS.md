# 手動E2Eテスト実行手順 - AGENTS.mdルール12遵守

## 🚨 重要: E2Eテストは最終ガードレール
AGENTS.mdルール12「すべてのE2Eテストに合格するまで開発と改善を実施する」

## 📋 実行手順

### Step 1: 新しいターミナルを開く
```bash
cd /Users/tmiyoshi/dev/cursor/kanban_v4/frontend
```

### Step 2: 最小限テストを実行
```bash
npx playwright test tests/e2e/minimal-test.spec.ts --workers=1 --reporter=line
```

### Step 3: カラム移動テストを実行
```bash
npx playwright test tests/e2e/column-drag-drop.spec.ts --workers=1 --reporter=line
```

### Step 4: 全E2Eテストを実行
```bash
npx playwright test --workers=1 --reporter=line
```

## 📊 期待される結果
- ✅ 全テスト合格: カラム移動修正が正常
- ❌ テスト失敗: 追加修正が必要

## 🔄 失敗時の対応
1. エラーメッセージを確認
2. 該当機能を修正
3. 再度E2Eテスト実行
4. 合格まで継続

**重要**: E2Eテストに合格するまで開発サイクルは完了しません

