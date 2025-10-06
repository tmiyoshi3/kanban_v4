#!/bin/bash
# 確実なE2E実行スクリプト - AGENTS.mdルール12遵守

set -e  # エラー時即座に終了

cd /Users/tmiyoshi/dev/cursor/kanban_v4/frontend

echo "🚀 確実なE2E実行開始"
echo "📊 環境確認中..."

# Step 1: サーバー起動確認（タイムアウトなし）
echo "🔍 フロントエンド確認..."
until curl -s http://localhost:3000 > /dev/null; do
  echo "⏳ フロントエンド起動待機中..."
  sleep 2
done
echo "✅ フロントエンド起動確認"

echo "🔍 バックエンド確認..."
until curl -s http://localhost:8081/q/health/ready > /dev/null; do
  echo "⏳ バックエンド起動待機中..."
  sleep 2
done
echo "✅ バックエンド起動確認"

# Step 2: 確実なE2Eテスト実行
echo "📊 確実なE2Eテスト実行中..."

# 最も重要なテストのみ実行
npx playwright test tests/e2e/reliable-column-move.spec.ts \
  --project=chromium \
  --reporter=line \
  --output=test-results

EXIT_CODE=$?

if [ $EXIT_CODE -eq 0 ]; then
  echo "✅ E2Eテスト合格 - AGENTS.mdルール12遵守完了"
  echo "📊 カラム移動機能は正常に動作しています"
else
  echo "❌ E2Eテスト失敗 - 修正が必要"
  echo "📊 テスト結果を確認してください"
fi

exit $EXIT_CODE

