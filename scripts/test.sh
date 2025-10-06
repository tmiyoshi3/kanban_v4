#!/bin/bash

# カンバンアプリテスト実行スクリプト
# Version: 1.0.0

set -e

# 色付きログ関数
log_info() {
    echo -e "\033[36m[INFO]\033[0m $1"
}

log_success() {
    echo -e "\033[32m[SUCCESS]\033[0m $1"
}

log_error() {
    echo -e "\033[31m[ERROR]\033[0m $1"
}

# フロントエンドテスト
test_frontend() {
    log_info "フロントエンドテストを実行しています..."
    cd frontend
    
    # 単体テスト
    npm run test -- --coverage --watchAll=false
    
    # 型チェック
    npm run type-check
    
    # Lint チェック
    npm run lint
    
    log_success "フロントエンドテストが完了しました"
    cd ..
}

# バックエンドテスト
test_backend() {
    log_info "バックエンドテストを実行しています..."
    cd backend
    
    # 単体テスト
    ./mvnw test
    
    # 統合テスト
    ./mvnw verify
    
    log_success "バックエンドテストが完了しました"
    cd ..
}

# E2Eテスト
test_e2e() {
    log_info "E2Eテストを実行しています..."
    
    # サービス起動確認
    if ! curl -s http://localhost:3000 > /dev/null; then
        log_error "フロントエンドが起動していません (http://localhost:3000)"
        log_info "先にサービスを起動してください: npm run dev"
        exit 1
    fi
    
    if ! curl -s http://localhost:8081/q/health > /dev/null; then
        log_error "バックエンドが起動していません (http://localhost:8081)"
        log_info "先にサービスを起動してください: ./mvnw quarkus:dev"
        exit 1
    fi
    
    cd frontend
    npm run test:e2e
    log_success "E2Eテストが完了しました"
    cd ..
}

# セキュリティテスト
test_security() {
    log_info "セキュリティテストを実行しています..."
    
    # フロントエンド脆弱性チェック
    cd frontend
    npm audit --audit-level=high
    cd ..
    
    # バックエンド脆弱性チェック
    cd backend
    ./mvnw org.owasp:dependency-check-maven:check
    cd ..
    
    log_success "セキュリティテストが完了しました"
}

# パフォーマンステスト
test_performance() {
    log_info "パフォーマンステストを実行しています..."
    
    # Lighthouse CI (フロントエンド)
    if command -v lhci &> /dev/null; then
        cd frontend
        lhci autorun
        cd ..
    else
        log_info "Lighthouse CI がインストールされていません（スキップ）"
    fi
    
    # JMeter (バックエンド) - オプション
    if [ -f "tests/performance/api-test.jmx" ]; then
        if command -v jmeter &> /dev/null; then
            jmeter -n -t tests/performance/api-test.jmx -l results/performance.jtl
        else
            log_info "JMeter がインストールされていません（スキップ）"
        fi
    fi
    
    log_success "パフォーマンステストが完了しました"
}

# テストレポート生成
generate_reports() {
    log_info "テストレポートを生成しています..."
    
    mkdir -p reports
    
    # カバレッジレポート統合
    if [ -d "frontend/coverage" ]; then
        cp -r frontend/coverage reports/frontend-coverage
    fi
    
    if [ -d "backend/target/site/jacoco" ]; then
        cp -r backend/target/site/jacoco reports/backend-coverage
    fi
    
    log_success "テストレポートが reports/ ディレクトリに生成されました"
}

# メイン実行
main() {
    echo "========================================"
    echo "      カンバンアプリテスト実行"
    echo "========================================"
    
    TEST_TYPE=${1:-"all"}
    
    case $TEST_TYPE in
        "frontend")
            test_frontend
            ;;
        "backend")
            test_backend
            ;;
        "e2e")
            test_e2e
            ;;
        "security")
            test_security
            ;;
        "performance")
            test_performance
            ;;
        "all"|*)
            test_frontend
            test_backend
            test_security
            generate_reports
            ;;
    esac
    
    echo ""
    log_success "テストが完了しました！"
    echo ""
    echo "📊 レポート:"
    echo "- カバレッジ: reports/"
    echo "- セキュリティ: backend/target/dependency-check-report.html"
    echo ""
    echo "🚀 E2Eテスト実行方法:"
    echo "1. サービス起動: docker-compose up -d"
    echo "2. E2Eテスト: ./scripts/test.sh e2e"
    echo ""
}

# スクリプト実行
main "$@"

