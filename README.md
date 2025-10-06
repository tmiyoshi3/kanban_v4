# カンバンアプリ v1.0.0

チーム用カンバンボード管理アプリケーション

## 🏗 アーキテクチャ

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │◄──►│   (Quarkus)     │◄──►│  (PostgreSQL)   │
│   Port: 3000    │    │   Port: 8080    │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 技術スタック

### フロントエンド
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Authentication**: NextAuth.js
- **Testing**: Jest + React Testing Library
- **E2E Testing**: Playwright

### バックエンド
- **Framework**: Quarkus 3.x
- **Language**: Java 21
- **Database**: PostgreSQL 17
- **ORM**: Hibernate with Panache
- **Migration**: Flyway
- **Testing**: JUnit 5 + TestContainers
- **API Documentation**: OpenAPI/Swagger

### インフラ・DevOps
- **Containerization**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **Code Quality**: ESLint, Prettier, Checkstyle, SpotBugs
- **Security**: OWASP dependency check, Snyk

## 📁 プロジェクト構造

```
kanban_v4/
├── frontend/                 # Next.js フロントエンド
│   ├── src/
│   │   ├── app/             # App Router
│   │   ├── components/      # React コンポーネント
│   │   ├── lib/            # ユーティリティ・設定
│   │   ├── stores/         # Zustand ストア
│   │   └── types/          # TypeScript 型定義
│   ├── public/             # 静的ファイル
│   ├── tests/              # テストファイル
│   ├── playwright.config.ts
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── package.json
├── backend/                 # Quarkus バックエンド
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/       # Java ソースコード
│   │   │   └── resources/  # 設定ファイル・マイグレーション
│   │   └── test/           # テストコード
│   ├── pom.xml
│   └── application.properties
├── database/               # データベース関連
│   ├── migrations/         # Flyway マイグレーション
│   ├── seeds/             # 初期データ
│   └── docker-compose.yml # PostgreSQL 設定
├── docker/                # Docker 設定
│   ├── frontend.Dockerfile
│   ├── backend.Dockerfile
│   └── docker-compose.yml
├── docs/                  # ドキュメント
│   ├── api/              # API ドキュメント
│   ├── architecture/     # アーキテクチャ設計
│   └── deployment/       # デプロイメント手順
├── scripts/              # 開発・運用スクリプト
│   ├── setup.sh         # 環境セットアップ
│   ├── build.sh         # ビルドスクリプト
│   └── test.sh          # テスト実行
├── .github/             # GitHub Actions
│   └── workflows/
├── doc/                 # プロジェクト管理ドキュメント
│   ├── SPECIFICATION.md
│   ├── DASHBOARD.md
│   └── review/
└── README.md
```

## 🛠 開発環境セットアップ

### 前提条件
- Node.js 18+
- Java 21+
- PostgreSQL 15+
- Docker & Docker Compose

### 1. リポジトリクローン
```bash
git clone <repository-url>
cd kanban_v4
```

### 2. 環境変数設定
```bash
cp .env.example .env.local
# 必要な環境変数を設定
```

### 3. データベース起動
```bash
cd database
docker-compose up -d
```

### 4. バックエンド起動
```bash
cd backend
./mvnw quarkus:dev
```

### 5. フロントエンド起動
```bash
cd frontend
npm install
npm run dev
```

## 🧪 テスト実行

### 単体テスト
```bash
# フロントエンド
cd frontend && npm test

# バックエンド
cd backend && ./mvnw test
```

### E2Eテスト
```bash
cd frontend && npm run test:e2e
```

### 全テスト実行
```bash
./scripts/test.sh
```

## 📊 品質管理

### コード品質チェック
```bash
# フロントエンド
cd frontend && npm run lint && npm run type-check

# バックエンド
cd backend && ./mvnw checkstyle:check spotbugs:check
```

### セキュリティチェック
```bash
# 依存関係脆弱性チェック
npm audit
./mvnw org.owasp:dependency-check-maven:check
```

## 🚀 デプロイメント

### 開発環境
```bash
docker-compose up --build
```

### 本番環境
詳細は `docs/deployment/` を参照

## 📝 開発ワークフロー

1. **機能開発**
   - 機能ブランチ作成
   - TDD でテスト先行開発
   - コード品質チェック通過

2. **レビュー**
   - プルリクエスト作成
   - 自動テスト実行
   - コードレビュー

3. **マージ**
   - CI/CD パイプライン実行
   - 自動デプロイ

## 🔗 関連リンク

- [仕様書](doc/SPECIFICATION.md)
- [開発ダッシュボード](doc/DASHBOARD.md)
- [API ドキュメント](docs/api/)
- [アーキテクチャ設計](docs/architecture/)

## 📄 ライセンス

MIT License

## 👥 コントリビューター

- AI Development Team

---

**Current Version**: v1.0.0  
**Last Updated**: 2025-09-16

