#!/bin/bash

# カンバンアプリ開発環境セットアップスクリプト
# Version: 1.0.0

set -e

echo "🚀 カンバンアプリ開発環境セットアップを開始します..."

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

log_warning() {
    echo -e "\033[33m[WARNING]\033[0m $1"
}

# 前提条件チェック
check_prerequisites() {
    log_info "前提条件をチェックしています..."
    
    # Node.js チェック
    if ! command -v node &> /dev/null; then
        log_error "Node.js がインストールされていません"
        exit 1
    fi
    log_success "Node.js $(node --version) が見つかりました"
    
    # Java チェック
    if ! command -v java &> /dev/null; then
        log_error "Java がインストールされていません"
        exit 1
    fi
    log_success "Java $(java --version | head -n1) が見つかりました"
    
    # Docker チェック
    if ! command -v docker &> /dev/null; then
        log_warning "Docker がインストールされていません（オプション）"
    else
        log_success "Docker $(docker --version) が見つかりました"
    fi
    
    # PostgreSQL チェック
    if ! command -v psql &> /dev/null; then
        log_warning "PostgreSQL クライアントがインストールされていません（オプション）"
    else
        log_success "PostgreSQL $(psql --version) が見つかりました"
    fi
}

# 環境変数ファイル作成
setup_env_files() {
    log_info "環境変数ファイルを作成しています..."
    
    # ルート .env ファイル
    if [ ! -f .env ]; then
        cat > .env << 'EOF'
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# NextAuth Configuration
NEXTAUTH_SECRET=your-nextauth-secret-key
NEXTAUTH_URL=http://localhost:3000

# Database Configuration
POSTGRES_DB=kanban_v4
POSTGRES_USER=kanban_user
POSTGRES_PASSWORD=kanban_password
EOF
        log_success ".env ファイルを作成しました"
        log_warning "Google OAuth の設定を .env ファイルで更新してください"
    else
        log_info ".env ファイルは既に存在します"
    fi
    
    # フロントエンド .env.local ファイル
    if [ ! -f frontend/.env.local ]; then
        cat > frontend/.env.local << 'EOF'
# Next.js Environment Variables
NEXT_PUBLIC_API_URL=http://localhost:8081

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-key

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
EOF
        log_success "frontend/.env.local ファイルを作成しました"
    else
        log_info "frontend/.env.local ファイルは既に存在します"
    fi
}

# フロントエンド依存関係インストール
setup_frontend() {
    log_info "フロントエンド依存関係をインストールしています..."
    cd frontend
    npm install
    log_success "フロントエンド依存関係のインストールが完了しました"
    cd ..
}

# バックエンド依存関係インストール
setup_backend() {
    log_info "バックエンド依存関係をインストールしています..."
    cd backend
    ./mvnw dependency:resolve
    log_success "バックエンド依存関係のインストールが完了しました"
    cd ..
}

# データベースセットアップ
setup_database() {
    log_info "データベースをセットアップしています..."
    
    if command -v docker &> /dev/null; then
        log_info "Docker を使用してPostgreSQLを起動します..."
        cd database
        docker-compose up -d
        log_success "PostgreSQL コンテナが起動しました"
        cd ..
        
        # データベース接続待機
        log_info "データベースの準備を待機しています..."
        sleep 10
        
        # 接続テスト
        if docker exec kanban_postgres pg_isready -U kanban_user -d kanban_v4 &> /dev/null; then
            log_success "データベース接続が確認できました"
        else
            log_warning "データベース接続の確認に失敗しました"
        fi
    else
        log_warning "Docker が利用できません。手動でPostgreSQLをセットアップしてください"
        log_info "データベース名: kanban_v4"
        log_info "ユーザー名: kanban_user"
        log_info "パスワード: kanban_password"
    fi
}

# Git フック設定
setup_git_hooks() {
    log_info "Git フックを設定しています..."
    
    # pre-commit フック
    cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash
echo "🔍 Pre-commit チェックを実行しています..."

# フロントエンド lint チェック
cd frontend
npm run lint
if [ $? -ne 0 ]; then
    echo "❌ フロントエンド lint エラーが検出されました"
    exit 1
fi

# フロントエンド 型チェック
npm run type-check
if [ $? -ne 0 ]; then
    echo "❌ TypeScript 型エラーが検出されました"
    exit 1
fi

cd ..

# バックエンド コンパイルチェック
cd backend
./mvnw compile
if [ $? -ne 0 ]; then
    echo "❌ バックエンド コンパイルエラーが検出されました"
    exit 1
fi

cd ..

echo "✅ Pre-commit チェックが完了しました"
EOF
    
    chmod +x .git/hooks/pre-commit
    log_success "Git pre-commit フックを設定しました"
}

# メイン実行
main() {
    echo "========================================"
    echo "  カンバンアプリ開発環境セットアップ"
    echo "========================================"
    
    check_prerequisites
    setup_env_files
    setup_frontend
    setup_backend
    setup_database
    setup_git_hooks
    
    echo ""
    echo "========================================"
    log_success "セットアップが完了しました！"
    echo "========================================"
    echo ""
    echo "📋 次のステップ:"
    echo "1. .env ファイルでGoogle OAuth設定を更新"
    echo "2. フロントエンド起動: cd frontend && npm run dev"
    echo "3. バックエンド起動: cd backend && ./mvnw quarkus:dev"
    echo "4. ブラウザで http://localhost:3000 にアクセス"
    echo ""
    echo "🔧 便利なコマンド:"
    echo "- 全テスト実行: ./scripts/test.sh"
    echo "- ビルド実行: ./scripts/build.sh"
    echo "- Docker起動: docker-compose up -d"
    echo ""
}

# スクリプト実行
main "$@"



