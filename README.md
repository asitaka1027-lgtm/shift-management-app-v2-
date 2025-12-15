# シフト管理Webアプリケーション

## 概要
スタッフのシフト管理と年収計算を行うフルスタックWebアプリケーション。管理者とスタッフの2つの役割をサポートし、直感的なUI/UXを提供します。

## 主要機能

### 管理者機能
- ✅ **スタッフ管理**: スタッフ情報（時給、年収上限、雇用区分）の登録・編集・削除
- ✅ **シフト管理**: 週次/月次カレンダー表示、ドラッグ&ドロップでのシフト編集
- ✅ **年収管理**: スタッフごとの年収進捗確認、リアルタイム予測、年収の壁の可視化
- ✅ **必要人数管理**: 曜日・時間帯ごとの必要スタッフ数設定と実人数との比較表示

### スタッフ機能
- ✅ **マイページ**: 自分のシフト確認（週次カレンダー）
- ✅ **週次サマリー**: 週の勤務日数、総勤務時間、予定給与の表示

## 技術スタック

### フロントエンド
- React 18 + TypeScript
- Vite (ビルドツール)
- Tailwind CSS (スタイリング)
- React Router (ルーティング)
- Axios (API通信)
- React Hot Toast (通知)
- React DnD (ドラッグ&ドロップ)

### バックエンド
- Node.js + TypeScript
- Express.js (Webフレームワーク)
- Prisma (ORM)
- PostgreSQL (データベース)
- JWT (認証)
- bcryptjs (パスワードハッシュ化)

### インフラ
- Docker + Docker Compose (ローカル開発環境)

## セットアップ手順

### 前提条件
- Node.js 18以上
- Docker Desktop
- Git

### 1. リポジトリのクローン
```bash
git clone <repository-url>
cd shift-management-app
```

### 2. データベースの起動
```bash
docker-compose up -d
```

### 3. バックエンドのセットアップ
```bash
cd backend

# 依存パッケージのインストール
npm install

# Prismaクライアントの生成
npx prisma generate

# データベースマイグレーション
npx prisma migrate dev --name init

# シードデータの投入
npm run prisma:seed

# 開発サーバーの起動
npm run dev
```

### 4. フロントエンドのセットアップ
```bash
cd frontend

# 依存パッケージのインストール
npm install

# 開発サーバーの起動
npm run dev
```

## アクセス

- **フロントエンド**: http://localhost:5173
- **バックエンドAPI**: http://localhost:3001
- **Prisma Studio**: http://localhost:5555 (`npm run prisma:studio`)

## テストアカウント

### 管理者
- **メール**: admin@example.com
- **パスワード**: admin123

### スタッフ
| 名前 | メール | パスワード |
|------|--------|-----------|
| 山田太郎 | staff1@example.com | staff123 |
| 佐藤花子 | staff2@example.com | staff123 |
| 鈴木一郎 | staff3@example.com | staff123 |

## プロジェクト構成

```
shift-management-app/
├── backend/
│   ├── src/
│   │   ├── routes/          # APIルート
│   │   ├── middleware/      # 認証・エラーハンドリング
│   │   └── index.ts         # エントリーポイント
│   ├── prisma/
│   │   ├── schema.prisma    # データベーススキーマ
│   │   └── seed.ts          # シードデータ
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # 共通コンポーネント
│   │   ├── pages/           # ページコンポーネント
│   │   ├── contexts/        # Reactコンテキスト
│   │   ├── hooks/           # カスタムフック
│   │   ├── utils/           # ユーティリティ関数
│   │   └── App.tsx
│   └── package.json
└── docker-compose.yml
```

## データベーススキーマ

### User
ユーザー認証情報
- id, name, email, passwordHash, role, createdAt, updatedAt

### StaffProfile
スタッフ詳細情報
- userId, employmentType, hourlyWage, annualIncomeLimit, isActive, preferredWeeklyHours

### Shift
シフト情報
- id, staffId, workDate, startTime, endTime, position, isFixed, hoursWorked, createdAt, updatedAt

### RequiredStaffSetting
必要人数設定
- id, weekday, timeSlot, requiredCount, createdAt, updatedAt

## 開発コマンド

### バックエンド
```bash
npm run dev          # 開発サーバー起動
npm run build        # ビルド
npm run start        # 本番起動
npm run prisma:studio # Prisma Studio起動
npm run prisma:seed  # シードデータ投入
```

### フロントエンド
```bash
npm run dev          # 開発サーバー起動
npm run build        # 本番ビルド
npm run preview      # ビルド結果のプレビュー
npm run lint         # ESLint実行
```

## 主要機能の使い方

### シフト管理
1. 管理者でログイン
2. 「シフト管理」メニューをクリック
3. カレンダー上の「+」ボタンでシフト作成
4. シフトカードをドラッグ&ドロップで移動
5. シフトカードをクリックして編集・削除

### 年収管理
1. 管理者でログイン
2. 「年収管理」メニューをクリック
3. スタッフごとの年収進捗を確認
4. シフトカレンダーでスタッフ名クリックで詳細パネル表示

### スタッフマイページ
1. スタッフアカウントでログイン
2. 自動的にマイページへリダイレクト
3. 週次カレンダーで自分のシフトを確認
4. 週間サマリーで給与予測を確認

## トラブルシューティング

### データベース接続エラー
```bash
# Dockerコンテナの状態確認
docker-compose ps

# データベースの再起動
docker-compose restart postgres
```

### マイグレーションエラー
```bash
# データベースのリセット
npx prisma migrate reset

# 再マイグレーション
npx prisma migrate dev
```

### ポート競合
- フロントエンド: `.env.local`の`VITE_PORT`を変更
- バックエンド: `.env`の`PORT`を変更

## セキュリティ

- ✅ パスワードはbcryptでハッシュ化
- ✅ JWT認証（トークン有効期限: 7日）
- ✅ ロールベースのアクセス制御
- ✅ CORS設定済み
- ✅ 環境変数による機密情報管理

## パフォーマンス最適化

- ✅ Prismaによる効率的なデータベースクエリ
- ✅ インデックス設定（email, workDate, staffId）
- ✅ React.memoによるコンポーネント最適化
- ✅ LazyLoadingによる初期表示高速化

## 今後の拡張案

- [ ] メール通知機能
- [ ] シフト申請・承認ワークフロー
- [ ] CSV/Excelエクスポート
- [ ] スマートフォン対応（レスポンシブ強化）
- [ ] カレンダー月次表示
- [ ] シフトテンプレート機能
- [ ] 複数事業所対応

## ライセンス

MIT License

## サポート

問題が発生した場合は、GitHubのIssuesページで報告してください。
