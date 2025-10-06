# カンバンアプリ仕様書 v1.0.0

## 1. アプリケーション概要

### 1.1 目的
スクラムチーム向けのカンバンボード管理アプリケーション。チームメンバーが協力してタスクの進捗を可視化し、効率的なプロジェクト管理を実現する。

### 1.2 対象ユーザー
- スクラムチーム（開発者、スクラムマスター、プロダクトオーナー）
- 5-10名程度のチーム規模を想定

### 1.3 基本コンセプト
- シンプルで直感的なUI/UX
- リアルタイムでの協調作業
- MVP（Minimum Viable Product）から開始し、継続的な機能拡張

## 2. 技術スタック

### 2.1 フロントエンド
- **フレームワーク**: Next.js (React)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS
- **状態管理**: Zustand または React Context
- **認証**: NextAuth.js (Google OAuth)

### 2.2 バックエンド
- **フレームワーク**: Quarkus (Java)
- **言語**: Java 17+
- **API**: RESTful API
- **認証**: JWT + Google OAuth
- **リアルタイム通信**: WebSocket (将来実装)

### 2.3 データベース
- **RDBMS**: PostgreSQL 15+
- **接続先**: localhost:5432
- **データベース名**: kanban_v4
- **マイグレーション**: Flyway
- **ORM**: Hibernate (Quarkus標準)

### 2.4 開発・運用
- **バージョン管理**: Git
- **パッケージ管理**: npm (Frontend), Maven (Backend)
- **テスト**: Jest + React Testing Library (Frontend), JUnit (Backend)
- **E2Eテスト**: Playwright
- **開発環境**: Docker Compose (将来)

## 3. 機能要件（MVP）

### 3.1 認証機能
- Googleアカウントによるログイン/ログアウト
- ユーザー情報の管理（名前、メールアドレス、アバター）

### 3.2 ボード管理
- ボードの作成（1チーム1ボード）
- ボード名の編集
- ボードの削除

### 3.3 カラム管理
- デフォルトカラム：「To Do」「In Progress」「Done」
- カラムの追加・編集・削除
- カラムの並び替え（ドラッグ&ドロップ）

### 3.4 カード管理
- カードの作成・編集・削除
- カードのタイトル・説明
- カードの担当者設定
- カードの優先度設定（High, Medium, Low）
- カードの期限設定
- カード間の並び替え（ドラッグ&ドロップ）
- カラム間のカード移動（ドラッグ&ドロップ）

### 3.5 チーム管理
- チームメンバーの招待（メールアドレス）
- メンバー一覧表示
- メンバーの権限管理（Admin, Member）

### 3.6 基本UI機能
- レスポンシブデザイン（デスクトップ・タブレット対応）
- ダークモード対応
- 操作のアンドゥ・リドゥ（将来実装）

## 4. 非機能要件

### 4.1 パフォーマンス
- ページ読み込み時間：3秒以内
- カード移動のレスポンス：100ms以内
- 同時接続ユーザー：50名まで対応

### 4.2 セキュリティ
- HTTPS通信の強制
- JWT トークンの適切な管理
- SQLインジェクション対策
- XSS対策
- CSRF対策

### 4.3 可用性
- 稼働率：99%以上（将来目標）
- データバックアップ（将来実装）

### 4.4 ユーザビリティ
- 直感的な操作性
- アクセシビリティ対応（WCAG 2.1 AA準拠）
- 多言語対応（日本語・英語、将来実装）

## 5. データモデル

### 5.1 主要エンティティ

#### User（ユーザー）
- id: UUID (Primary Key)
- google_id: String (Unique)
- email: String (Unique)
- name: String
- avatar_url: String
- created_at: Timestamp
- updated_at: Timestamp

#### Team（チーム）
- id: UUID (Primary Key)
- name: String
- description: Text
- created_by: UUID (Foreign Key to User)
- created_at: Timestamp
- updated_at: Timestamp

#### TeamMember（チームメンバー）
- id: UUID (Primary Key)
- team_id: UUID (Foreign Key to Team)
- user_id: UUID (Foreign Key to User)
- role: Enum (ADMIN, MEMBER)
- joined_at: Timestamp

#### Board（ボード）
- id: UUID (Primary Key)
- team_id: UUID (Foreign Key to Team)
- name: String
- description: Text
- created_at: Timestamp
- updated_at: Timestamp

#### Column（カラム）
- id: UUID (Primary Key)
- board_id: UUID (Foreign Key to Board)
- name: String
- position: Integer
- created_at: Timestamp
- updated_at: Timestamp

#### Card（カード）
- id: UUID (Primary Key)
- column_id: UUID (Foreign Key to Column)
- title: String
- description: Text
- assignee_id: UUID (Foreign Key to User, nullable)
- priority: Enum (HIGH, MEDIUM, LOW)
- due_date: Date (nullable)
- position: Integer
- created_by: UUID (Foreign Key to User)
- created_at: Timestamp
- updated_at: Timestamp

## 6. API設計

### 6.1 認証API
- POST /api/auth/google - Google OAuth認証
- POST /api/auth/logout - ログアウト
- GET /api/auth/me - 現在のユーザー情報取得

### 6.2 チームAPI
- GET /api/teams - チーム一覧取得
- POST /api/teams - チーム作成
- GET /api/teams/{id} - チーム詳細取得
- PUT /api/teams/{id} - チーム更新
- DELETE /api/teams/{id} - チーム削除
- POST /api/teams/{id}/members - メンバー招待
- DELETE /api/teams/{id}/members/{userId} - メンバー削除

### 6.3 ボードAPI
- GET /api/teams/{teamId}/boards - ボード一覧取得
- POST /api/teams/{teamId}/boards - ボード作成
- GET /api/boards/{id} - ボード詳細取得（カラム・カード含む）
- PUT /api/boards/{id} - ボード更新
- DELETE /api/boards/{id} - ボード削除

### 6.4 カラムAPI
- POST /api/boards/{boardId}/columns - カラム作成
- PUT /api/columns/{id} - カラム更新
- DELETE /api/columns/{id} - カラム削除
- PUT /api/columns/reorder - カラム並び替え

### 6.5 カードAPI
- POST /api/columns/{columnId}/cards - カード作成
- PUT /api/cards/{id} - カード更新
- DELETE /api/cards/{id} - カード削除
- PUT /api/cards/{id}/move - カード移動
- PUT /api/cards/reorder - カード並び替え

## 7. 画面設計

### 7.1 主要画面
1. **ログイン画面** - Google OAuth認証
2. **チーム選択画面** - 参加チーム一覧
3. **ボード画面** - メインのカンバンボード
4. **チーム設定画面** - メンバー管理
5. **ユーザー設定画面** - プロフィール編集

### 7.2 UI/UXガイドライン
- マテリアルデザインベース
- カラーパレット：プライマリ（青系）、セカンダリ（緑系）
- フォント：Noto Sans JP
- アイコン：Heroicons

## 8. 開発計画

### 8.1 Phase 1: 基盤構築（v1.1.0）
- プロジェクト初期化
- データベース設計・構築
- 認証機能実装
- 基本的なCRUD API実装

### 8.2 Phase 2: コア機能（v1.2.0）
- ボード・カラム・カード管理
- ドラッグ&ドロップ機能
- 基本的なUI実装

### 8.3 Phase 3: チーム機能（v1.3.0）
- チーム管理機能
- メンバー招待機能
- 権限管理

### 8.4 Phase 4: 品質向上（v1.4.0）
- E2Eテスト実装
- パフォーマンス最適化
- セキュリティ強化

## 9. 品質基準

### 9.1 テスト基準
- 単体テストカバレッジ：80%以上
- 統合テストカバレッジ：70%以上
- E2Eテスト：主要ユーザーフロー100%カバー

### 9.2 コード品質
- ESLint + Prettier（Frontend）
- Checkstyle + SpotBugs（Backend）
- SonarQube品質ゲート通過

### 9.3 セキュリティ
- OWASP Top 10対策
- 依存関係の脆弱性チェック
- 定期的なセキュリティ監査

## 10. リスク管理

### 10.1 技術リスク
- PostgreSQL接続問題 → Docker化で環境統一
- 認証トークン管理 → セキュアな実装パターン採用
- リアルタイム同期 → 段階的実装

### 10.2 スケジュールリスク
- 機能過多 → MVP優先、段階的リリース
- 品質問題 → 継続的テスト、レビュー体制

### 10.3 運用リスク
- データ損失 → バックアップ戦略
- パフォーマンス劣化 → 監視・アラート体制

---

**作成日**: 2025-09-16  
**バージョン**: v1.0.0  
**作成者**: AI Development Team

