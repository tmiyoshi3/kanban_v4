#!/bin/bash

# カンバンアプリビルドスクリプト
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

# フロントエンドビルド
build_frontend() {
    log_info "フロントエンドをビルドしています..."
    cd frontend
    
    # 依存関係インストール
    npm ci
    
    # 型チェック
    npm run type-check
    
    # Lint チェック
    npm run lint
    
    # ビルド実行
    npm run build
    
    log_success "フロントエンドビルドが完了しました"
    cd ..
}

# バックエンドビルド
build_backend() {
    log_info "バックエンドをビルドしています..."
    cd backend
    
    # 依存関係解決
    ./mvnw dependency:resolve
    
    # コンパイル
    ./mvnw compile
    
    # テスト実行
    ./mvnw test
    
    # パッケージ作成
    ./mvnw package -Dquarkus.package.jar.type=uber-jar
    
    log_success "バックエンドビルドが完了しました"
    cd ..
}

# Docker イメージビルド
build_docker() {
    log_info "Docker イメージをビルドしています..."
    
    # フロントエンド Docker イメージ
    docker build -f docker/frontend.Dockerfile -t kanban-frontend:latest ./frontend
    
    # バックエンド Docker イメージ
    docker build -f docker/backend.Dockerfile -t kanban-backend:latest ./backend
    
    log_success "Docker イメージビルドが完了しました"
}

# 成果物確認
verify_artifacts() {
    log_info "ビルド成果物を確認しています..."
    
    # フロントエンド成果物
    if [ -d "frontend/.next" ]; then
        log_success "フロントエンド成果物: frontend/.next"
    else
        log_error "フロントエンド成果物が見つかりません"
        exit 1
    fi
    
    # バックエンド成果物
    if [ -f "backend/target/quarkus-app/quarkus-run.jar" ]; then
        log_success "バックエンド成果物: backend/target/quarkus-app/quarkus-run.jar"
    else
        log_error "バックエンド成果物が見つかりません"
        exit 1
    fi
}

# メイン実行
main() {
    echo "========================================"
    echo "      カンバンアプリビルド実行"
    echo "========================================"
    
    BUILD_TYPE=${1:-"all"}
    
    case $BUILD_TYPE in
        "frontend")
            build_frontend
            ;;
        "backend")
            build_backend
            ;;
        "docker")
            build_frontend
            build_backend
            build_docker
            ;;
        "all"|*)
            build_frontend
            build_backend
            verify_artifacts
            ;;
    esac
    
    echo ""
    log_success "ビルドが完了しました！"
    echo ""
    echo "📦 成果物:"
    echo "- フロントエンド: frontend/.next/"
    echo "- バックエンド: backend/target/"
    echo ""
}

# スクリプト実行
main "$@"

