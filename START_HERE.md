# 🎯 START HERE - シフト管理アプリ

## ようこそ！

このシフト管理Webアプリケーションへようこそ！
このドキュメントは、プロジェクトを**最速で理解・起動**するためのガイドです。

---

## 📖 ドキュメント一覧（どれから読む？）

### 🚀 **今すぐ使いたい方**
👉 **[QUICKSTART.md](./QUICKSTART.md)** - 5分で起動するクイックスタート
- 最短でアプリを起動してテストできます
- コマンドをコピー&ペーストするだけ

### 📚 **全体を理解したい方**
👉 **[README.md](./README.md)** - プロジェクトの全体概要
- 機能一覧、技術スタック、セットアップ手順
- 初めてプロジェクトに触れる方におすすめ

### 🛠 **技術仕様を知りたい方**
👉 **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - 技術詳細・設計書
- データベーススキーマ、API仕様
- アーキテクチャ、デザインパターン

### 🚢 **本番環境にデプロイする方**
👉 **[DEPLOYMENT.md](./DEPLOYMENT.md)** - デプロイガイド
- Heroku、AWS、DigitalOceanへのデプロイ手順
- セキュリティ設定、パフォーマンスチューニング

### ✅ **動作確認したい方**
👉 **[FINAL_CHECKLIST.md](./FINAL_CHECKLIST.md)** - 最終チェックリスト
- 全機能の動作確認項目
- デプロイ前のセキュリティチェック

### 🎉 **プロジェクト完成報告**
👉 **[COMPLETION_REPORT.md](./COMPLETION_REPORT.md)** - 完成報告書
- 実装完了ステップ一覧
- 成果物、コード統計、学習ポイント

---

## ⚡ 超クイックスタート（3ステップ）

### 1️⃣ データベース起動
```bash
docker-compose up -d
```

### 2️⃣ バックエンド起動
```bash
cd backend
npm install && npx prisma generate && npx prisma migrate dev --name init && npm run prisma:seed && npm run dev
```

### 3️⃣ フロントエンド起動（新しいターミナル）
```bash
cd frontend
npm install && npm run dev
```

**完了！** http://localhost:5173 にアクセス

---

## 🔑 テストアカウント

| 役割 | メール | パスワード | アクセス権限 |
|------|--------|-----------|-------------|
| **管理者** | admin@example.com | admin123 | 全機能 |
| **スタッフ** | staff1@example.com | staff123 | 自分のシフトのみ |

---

## 🎯 何ができるアプリ？

### 管理者（admin@example.com）
- ✅ **スタッフ管理**: 時給、年収上限、雇用区分の設定
- ✅ **シフト作成**: ドラッグ&ドロップで直感的に編集
- ✅ **年収管理**: 年収の壁を可視化（安全/注意/危険ゾーン）
- ✅ **必要人数管理**: 時間帯ごとの適正人数と実人数を比較

### スタッフ（staff1@example.com）
- ✅ **マイシフト確認**: 自分のシフトをカレンダー表示
- ✅ **給与予測**: 週間の勤務時間・予定給与を確認

---

## 🏗 技術スタック（一目でわかる）

```
┌─────────────────────────────────────────┐
│         Frontend (React)                │
│  Vite + TypeScript + Tailwind CSS       │
│  React Router + React DnD               │
└──────────────┬──────────────────────────┘
               │ HTTP/JSON (REST API)
┌──────────────▼──────────────────────────┐
│         Backend (Node.js)               │
│  Express + TypeScript + JWT             │
│  Prisma ORM + bcryptjs                  │
└──────────────┬──────────────────────────┘
               │ SQL
┌──────────────▼──────────────────────────┐
│       Database (PostgreSQL)             │
│  Docker Container                       │
└─────────────────────────────────────────┘
```

---

## 📁 プロジェクト構成（シンプル版）

```
shift-management-app/
├── 📄 ドキュメント
│   ├── START_HERE.md          ← 今ここ！
│   ├── QUICKSTART.md          ← 5分で起動
│   ├── README.md              ← 全体概要
│   ├── PROJECT_SUMMARY.md     ← 技術詳細
│   ├── DEPLOYMENT.md          ← デプロイ
│   ├── FINAL_CHECKLIST.md     ← チェックリスト
│   └── COMPLETION_REPORT.md   ← 完成報告
│
├── 🖥 backend/
│   ├── src/
│   │   ├── routes/            ← API実装
│   │   ├── middleware/        ← 認証・エラー処理
│   │   └── index.ts           ← エントリーポイント
│   └── prisma/
│       ├── schema.prisma      ← DBスキーマ
│       └── seed.ts            ← テストデータ
│
├── 🎨 frontend/
│   └── src/
│       ├── pages/             ← ページコンポーネント
│       ├── components/        ← 再利用コンポーネント
│       ├── contexts/          ← 状態管理
│       ├── hooks/             ← カスタムフック
│       └── utils/             ← ユーティリティ
│
└── 🐳 docker-compose.yml      ← Docker設定
```

---

## 🎨 画面一覧

### 管理者画面
1. **ログイン画面** (`/login`)
2. **管理ダッシュボード** (`/admin`)
3. **スタッフ一覧** (`/admin/staff`)
4. **スタッフ詳細・編集** (`/admin/staff/:id`)
5. **シフトカレンダー** (`/admin/shifts`) ← メイン機能
6. **年収管理** (`/admin/income`)

### スタッフ画面
1. **ログイン画面** (`/login`)
2. **マイページ** (`/staff`) ← 自分のシフトのみ

---

## 🔧 よくある質問（FAQ）

### Q1: ポートが既に使用されている
```bash
# ポート確認
lsof -i :3001  # バックエンド
lsof -i :5173  # フロントエンド
lsof -i :5432  # PostgreSQL

# プロセスをkill
kill -9 <PID>
```

### Q2: データベースマイグレーションエラー
```bash
cd backend
npx prisma migrate reset  # データベースリセット
npm run prisma:seed       # テストデータ再投入
```

### Q3: npm installが遅い
```bash
# npmキャッシュクリア
npm cache clean --force

# または yarn を使用
yarn install
```

---

## 🎓 学習リソース

このプロジェクトで使用している技術の公式ドキュメント：

- **React**: https://react.dev
- **TypeScript**: https://www.typescriptlang.org
- **Prisma**: https://www.prisma.io/docs
- **Express**: https://expressjs.com
- **Tailwind CSS**: https://tailwindcss.com
- **Vite**: https://vitejs.dev

---

## 🚀 次のステップ

1. ✅ [QUICKSTART.md](./QUICKSTART.md) でアプリを起動
2. ✅ 管理者でログインして全機能を試す
3. ✅ スタッフでログインしてマイページを確認
4. ✅ [FINAL_CHECKLIST.md](./FINAL_CHECKLIST.md) で動作確認
5. ✅ [DEPLOYMENT.md](./DEPLOYMENT.md) で本番デプロイ

---

## 📞 サポート

困ったときは：
1. 各ドキュメントのトラブルシューティングセクションを確認
2. GitHubでIssue作成
3. コミュニティに質問

---

## 🎉 完成度

| カテゴリ | ステータス |
|----------|-----------|
| 機能実装 | ✅ 100% |
| ドキュメント | ✅ 充実 |
| セキュリティ | ✅ 基本対策済み |
| UI/UX | ✅ 直感的 |
| テスト | ⚠️ 手動テストのみ |
| デプロイ準備 | ✅ 可能 |

---

**それでは、シフト管理アプリを楽しんでください！** 🎉

**Happy Shift Managing! 📅✨**
