# 📂 ファイル構成一覧

このドキュメントは、プロジェクト内の全ファイルの概要を示します。

---

## 📊 ファイル統計

| カテゴリ | ファイル数 |
|----------|-----------|
| TypeScript/TSXファイル | 37 |
| JSONファイル | 6 |
| Markdownドキュメント | 15 |
| 設定ファイル | 9 |
| **合計** | **67+** |

---

## 📁 ディレクトリ構造

```
shift-management-app/
│
├── 📄 ドキュメント (15ファイル)
│   ├── START_HERE.md              ← 🎯 最初に読むファイル
│   ├── QUICKSTART.md              ← ⚡ 5分で起動
│   ├── README.md                  ← 📖 全体概要
│   ├── PROJECT_SUMMARY.md         ← 🛠 技術仕様
│   ├── DEPLOYMENT.md              ← 🚢 デプロイガイド
│   ├── FINAL_CHECKLIST.md         ← ✅ チェックリスト
│   ├── COMPLETION_REPORT.md       ← 🎉 完成報告
│   ├── FILES_OVERVIEW.md          ← 📂 このファイル
│   ├── SETUP_STEP2.md             ← ステップ別手順
│   ├── SETUP_STEP3.md
│   ├── SETUP_STEP4.md
│   ├── SETUP_STEP5.md
│   ├── SETUP_STEP6.md
│   ├── SETUP_STEP7.md
│   ├── SETUP_STEP8.md
│   └── SETUP_STEP9.md
│
├── 🐳 インフラ設定
│   ├── docker-compose.yml         ← PostgreSQL設定
│   └── .gitignore                 ← Git除外設定
│
├── 🖥 backend/ (バックエンド)
│   ├── 📦 設定ファイル
│   │   ├── package.json           ← 依存関係
│   │   ├── tsconfig.json          ← TypeScript設定
│   │   ├── .eslintrc.json         ← ESLint設定
│   │   └── .env.example           ← 環境変数テンプレート
│   │
│   ├── 🗄 prisma/ (データベース)
│   │   ├── schema.prisma          ← DBスキーマ定義
│   │   └── seed.ts                ← テストデータ
│   │
│   └── 💻 src/ (ソースコード)
│       ├── index.ts               ← エントリーポイント
│       │
│       ├── middleware/
│       │   ├── auth.ts            ← JWT認証
│       │   └── errorHandler.ts    ← エラーハンドリング
│       │
│       └── routes/
│           ├── auth.ts            ← 認証API
│           ├── staff.ts           ← スタッフ管理API
│           ├── shifts.ts          ← シフト管理API
│           ├── required-staff.ts  ← 必要人数API
│           └── income.ts          ← 年収計算API
│
└── 🎨 frontend/ (フロントエンド)
    ├── 📦 設定ファイル
    │   ├── package.json           ← 依存関係
    │   ├── tsconfig.json          ← TypeScript設定
    │   ├── tsconfig.node.json     ← Node用TS設定
    │   ├── vite.config.ts         ← Vite設定
    │   ├── tailwind.config.js     ← Tailwind設定
    │   ├── postcss.config.js      ← PostCSS設定
    │   └── index.html             ← HTMLテンプレート
    │
    └── 💻 src/ (ソースコード)
        ├── main.tsx               ← エントリーポイント
        ├── App.tsx                ← メインアプリ
        │
        ├── types/ (型定義 5ファイル)
        │   ├── auth.ts
        │   ├── staff.ts
        │   ├── shift.ts
        │   ├── required-staff.ts
        │   └── income.ts
        │
        ├── contexts/ (状態管理 1ファイル)
        │   └── AuthContext.tsx    ← 認証コンテキスト
        │
        ├── pages/ (ページ 7ファイル)
        │   ├── LoginPage.tsx      ← ログイン
        │   ├── AdminDashboard.tsx ← 管理ダッシュボード
        │   ├── StaffListPage.tsx  ← スタッフ一覧
        │   ├── StaffDetailPage.tsx ← スタッフ詳細
        │   ├── ShiftCalendarPage.tsx ← シフトカレンダー
        │   ├── IncomeManagementPage.tsx ← 年収管理
        │   └── StaffMyPage.tsx    ← スタッフマイページ
        │
        ├── components/ (コンポーネント 8ファイル)
        │   ├── ProtectedRoute.tsx ← 保護ルート
        │   ├── ShiftCard.tsx      ← シフトカード
        │   ├── ShiftModal.tsx     ← シフト編集モーダル
        │   ├── IncomePanel.tsx    ← 年収パネル
        │   ├── Toast.tsx          ← トースト通知
        │   ├── LoadingSpinner.tsx ← ローディング
        │   ├── ErrorBoundary.tsx  ← エラー境界
        │   └── ErrorMessage.tsx   ← エラー表示
        │
        ├── hooks/ (カスタムフック 2ファイル)
        │   ├── useToast.tsx       ← トーストフック
        │   └── useAsync.ts        ← 非同期処理フック
        │
        └── utils/ (ユーティリティ 2ファイル)
            ├── dateUtils.ts       ← 日付処理
            └── errorHandler.ts    ← エラー処理
```

---

## 📄 ドキュメント詳細

### エントリーポイント
- **START_HERE.md** (8KB)
  - プロジェクトの最初に読むべきファイル
  - 他のドキュメントへのナビゲーション
  - 超クイックスタート手順

### セットアップ・運用
- **QUICKSTART.md** (4KB)
  - 5分で起動する手順
  - トラブルシューティング
  - 便利なコマンド集

- **README.md** (7KB)
  - プロジェクト全体概要
  - 詳細なセットアップ手順
  - 機能一覧、使い方

### 技術仕様
- **PROJECT_SUMMARY.md** (13KB)
  - データベース設計
  - API エンドポイント一覧
  - 技術スタック詳細
  - UI/UX設計原則

### デプロイ・運用
- **DEPLOYMENT.md** (8KB)
  - 本番環境デプロイ手順
  - Heroku、AWS、DigitalOcean対応
  - セキュリティ設定
  - パフォーマンスチューニング

### テスト・品質管理
- **FINAL_CHECKLIST.md** (6KB)
  - 全機能動作確認項目
  - デプロイ前チェックリスト
  - セキュリティチェック

### プロジェクト管理
- **COMPLETION_REPORT.md** (13KB)
  - 実装完了ステップ一覧
  - 成果物サマリー
  - コード統計
  - 学習ポイント

- **FILES_OVERVIEW.md** (このファイル)
  - ファイル構成一覧
  - 各ファイルの説明

### ステップ別手順
- **SETUP_STEP[2-9].md** (各2-8KB)
  - 各ステップの詳細実装手順
  - コマンド、コード例
  - 動作確認方法

---

## 🖥 バックエンドファイル詳細

### 設定ファイル
| ファイル | 説明 |
|---------|------|
| `package.json` | 依存パッケージ、スクリプト定義 |
| `tsconfig.json` | TypeScriptコンパイラ設定 |
| `.eslintrc.json` | コード品質チェック設定 |
| `.env.example` | 環境変数テンプレート |

### Prismaファイル
| ファイル | 説明 | 行数目安 |
|---------|------|----------|
| `prisma/schema.prisma` | DBスキーマ定義（4テーブル） | 100行 |
| `prisma/seed.ts` | テストデータ投入スクリプト | 200行 |

### ソースコード
| ファイル | 説明 | 行数目安 |
|---------|------|----------|
| `src/index.ts` | エントリーポイント、Express設定 | 100行 |
| `src/middleware/auth.ts` | JWT認証、ロール制御 | 80行 |
| `src/middleware/errorHandler.ts` | エラーハンドリング | 60行 |
| `src/routes/auth.ts` | ログイン、ユーザー情報API | 100行 |
| `src/routes/staff.ts` | スタッフCRUD API | 200行 |
| `src/routes/shifts.ts` | シフトCRUD API | 250行 |
| `src/routes/required-staff.ts` | 必要人数設定API | 100行 |
| `src/routes/income.ts` | 年収計算API | 200行 |

**バックエンド総コード行数**: 約1,500行

---

## 🎨 フロントエンドファイル詳細

### 設定ファイル
| ファイル | 説明 |
|---------|------|
| `package.json` | 依存パッケージ、スクリプト |
| `tsconfig.json` | TypeScript設定 |
| `vite.config.ts` | Viteビルド設定 |
| `tailwind.config.js` | Tailwind CSS設定 |
| `index.html` | HTMLテンプレート |

### コアファイル
| ファイル | 説明 | 行数目安 |
|---------|------|----------|
| `src/main.tsx` | エントリーポイント | 20行 |
| `src/App.tsx` | ルーティング、アプリ構造 | 150行 |

### 型定義（types/）
| ファイル | 説明 | 行数目安 |
|---------|------|----------|
| `auth.ts` | ユーザー、認証関連型 | 30行 |
| `staff.ts` | スタッフプロフィール型 | 40行 |
| `shift.ts` | シフト関連型 | 40行 |
| `required-staff.ts` | 必要人数設定型 | 30行 |
| `income.ts` | 年収情報型 | 40行 |

### ページ（pages/）
| ファイル | 説明 | 行数目安 |
|---------|------|----------|
| `LoginPage.tsx` | ログイン画面 | 150行 |
| `AdminDashboard.tsx` | 管理ダッシュボード | 200行 |
| `StaffListPage.tsx` | スタッフ一覧 | 200行 |
| `StaffDetailPage.tsx` | スタッフ詳細・編集 | 350行 |
| `ShiftCalendarPage.tsx` | シフトカレンダー（メイン） | 500行 |
| `IncomeManagementPage.tsx` | 年収管理 | 300行 |
| `StaffMyPage.tsx` | スタッフマイページ | 300行 |

### コンポーネント（components/）
| ファイル | 説明 | 行数目安 |
|---------|------|----------|
| `ProtectedRoute.tsx` | 保護ルート | 80行 |
| `ShiftCard.tsx` | シフトカード表示 | 150行 |
| `ShiftModal.tsx` | シフト編集モーダル | 400行 |
| `IncomePanel.tsx` | 年収情報パネル | 250行 |
| `Toast.tsx` | トースト通知 | 100行 |
| `LoadingSpinner.tsx` | ローディング表示 | 50行 |
| `ErrorBoundary.tsx` | エラー境界 | 80行 |
| `ErrorMessage.tsx` | エラーメッセージ | 50行 |

### ユーティリティ（utils/）
| ファイル | 説明 | 行数目安 |
|---------|------|----------|
| `dateUtils.ts` | 日付処理関数 | 150行 |
| `errorHandler.ts` | エラー処理ヘルパー | 80行 |

### カスタムフック（hooks/）
| ファイル | 説明 | 行数目安 |
|---------|------|----------|
| `useToast.tsx` | トースト管理 | 50行 |
| `useAsync.ts` | 非同期処理管理 | 50行 |

**フロントエンド総コード行数**: 約3,500行

---

## 📊 コード統計サマリー

| カテゴリ | ファイル数 | 総行数 |
|----------|-----------|--------|
| バックエンド | 10+ | 1,500行 |
| フロントエンド | 30+ | 3,500行 |
| ドキュメント | 15 | 10,000行+ |
| **合計** | **55+** | **15,000行+** |

---

## 🎯 重要度別ファイル一覧

### ⭐⭐⭐ 最重要（必読）
- `START_HERE.md` - エントリーポイント
- `QUICKSTART.md` - 起動手順
- `docker-compose.yml` - インフラ設定
- `backend/src/index.ts` - バックエンドエントリー
- `frontend/src/App.tsx` - フロントエンドエントリー
- `backend/prisma/schema.prisma` - データベース設計

### ⭐⭐ 重要（理解推奨）
- `README.md` - 全体概要
- `PROJECT_SUMMARY.md` - 技術仕様
- `backend/src/middleware/auth.ts` - 認証
- `frontend/src/contexts/AuthContext.tsx` - 認証状態管理
- `frontend/src/pages/ShiftCalendarPage.tsx` - メイン機能

### ⭐ 参照用（必要に応じて）
- `DEPLOYMENT.md` - デプロイ時
- `FINAL_CHECKLIST.md` - テスト時
- 各種STEPドキュメント - 段階的実装時
- その他のコンポーネント/ユーティリティ

---

## 🔄 ファイル依存関係

### バックエンド
```
index.ts
 ├── middleware/auth.ts
 ├── middleware/errorHandler.ts
 └── routes/
      ├── auth.ts (uses: prisma, bcrypt, jwt)
      ├── staff.ts (uses: prisma, auth middleware)
      ├── shifts.ts (uses: prisma, auth middleware)
      ├── required-staff.ts (uses: prisma, auth middleware)
      └── income.ts (uses: prisma, auth middleware)
```

### フロントエンド
```
App.tsx
 ├── contexts/AuthContext.tsx
 ├── pages/
 │    ├── LoginPage.tsx
 │    ├── AdminDashboard.tsx
 │    ├── StaffListPage.tsx
 │    ├── StaffDetailPage.tsx
 │    ├── ShiftCalendarPage.tsx (uses: ShiftCard, ShiftModal, IncomePanel)
 │    ├── IncomeManagementPage.tsx
 │    └── StaffMyPage.tsx
 ├── components/ (再利用可能)
 ├── hooks/ (共通ロジック)
 └── utils/ (ヘルパー関数)
```

---

## 📝 ファイル命名規則

### TypeScript/TSX
- **PascalCase**: コンポーネント、ページ（例: `ShiftCard.tsx`, `LoginPage.tsx`）
- **camelCase**: ユーティリティ、フック（例: `dateUtils.ts`, `useToast.tsx`）
- **kebab-case**: APIルート（例: `required-staff.ts`）

### Markdown
- **UPPERCASE**: トップレベルドキュメント（例: `README.md`, `QUICKSTART.md`）
- **SETUP_STEP**: ステップ別ドキュメント（例: `SETUP_STEP2.md`）

---

## 🎉 まとめ

このプロジェクトには**67以上のファイル、15,000行以上のコード**が含まれており、フルスタックWebアプリケーションとして完全に機能します。

**最初に読むファイル**: [START_HERE.md](./START_HERE.md)

**Happy Coding! 🚀**
