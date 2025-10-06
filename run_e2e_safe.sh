#!/bin/bash
# AGENTS.mdルール12遵守: E2Eテスト安全実行スクリプト

cd /Users/tmiyoshi/dev/cursor/kanban_v4/frontend

echo "🚀 E2Eテスト開始 - AGENTS.mdルール12遵守"
echo "📊 最小限テストから開始..."

# Step 1: 最小限テストを実行
timeout 30 npx playwright test tests/e2e/minimal-test.spec.ts --workers=1 --timeout=20000

if [ $? -eq 0 ]; then
    echo "✅ 最小限テスト合格"
    echo "📊 カラム移動テストを実行..."
    
    # Step 2: カラム移動テストを実行
    timeout 60 npx playwright test tests/e2e/column-drag-drop.spec.ts --workers=1 --timeout=30000
    
    if [ $? -eq 0 ]; then
        echo "✅ カラム移動テスト合格"
        echo "📊 全E2Eテストを実行..."
        
        # Step 3: 全テストを実行
        timeout 120 npx playwright test --workers=1 --timeout=30000
    else
        echo "❌ カラム移動テスト失敗 - 修正が必要"
        exit 1
    fi
else
    echo "❌ 最小限テスト失敗 - 基本設定を確認"
    exit 1
fi

