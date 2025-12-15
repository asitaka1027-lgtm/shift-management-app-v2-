# クイックスタートガイド

## 🚀 5分でシフト管理アプリを起動

### 前提条件
- ✅ Node.js 18以上がインストール済み
- ✅ Docker Desktopがインストール済み（起動中）

---

## ステップ1: データベース起動（30秒）

プロジェクトルートで以下を実行：

```bash
docker-compose up -d
```

**確認**：`docker ps` でPostgreSQLコンテナが起動中であること

---

## ステップ2: バックエンド起動（2分）

```bash
cd backend

# 依存パッケージインストール
npm install

# Prismaクライアント生成
npx prisma generate

# データベースマイグレーション
npx prisma migrate dev --name init

# テストデータ投入
npm run prisma:seed

# サーバー起動
npm run dev
```

**確認**：
- ターミナルに "🚀 Server is running on http://localhost:3001" と表示
- http://localhost:3001/api/health にアクセスして `{"status": "ok", ...}` が返ってくる

---

## ステップ3: フロントエンド起動（1分）

**新しいターミナルを開いて**：

```bash
cd frontend

# 依存パッケージインストール
npm install

# 開発サーバー起動
npm run dev
```

**確認**：
- ターミナルに "http://localhost:5173" と表示
- ブラウザで http://localhost:5173 にアクセス

---

## ステップ4: ログインしてみよう（30秒）

### 管理者としてログイン
```
メール: admin@example.com
パスワード: admin123
```

**できること**：
- スタッフ管理（一覧・編集・削除）
- シフト作成・編集（ドラッグ&ドロップ）
- 年収管理（進捗確認）

### スタッフとしてログイン
```
メール: staff1@example.com
パスワード: staff123
```

**できること**：
- 自分のシフト確認
- 週次給与予測確認

---

## 🎉 完了！

これでシフト管理アプリが起動しました。

### 次のステップ

1. **管理者画面を探索**
   - スタッフ一覧から情報を編集してみる
   - シフトカレンダーでシフトを作成・移動してみる
   - 年収管理で進捗を確認してみる

2. **スタッフ画面を確認**
   - staff2@example.com や staff3@example.com でもログインしてみる
   - 週ナビゲーションで前後の週を見てみる

3. **データベースを見てみる**（オプション）
   ```bash
   cd backend
   npm run prisma:studio
   ```
   http://localhost:5555 でPrisma Studioが開く

---

## トラブルシューティング

### ポート3001が既に使用中
```bash
# 既存のプロセスを探す
lsof -i :3001

# プロセスをkill
kill -9 <PID>
```

### ポート5173が既に使用中
```bash
# frontend/.env.localを作成
echo "VITE_PORT=5174" > .env.local

# 再起動
npm run dev
```

### データベース接続エラー
```bash
# Dockerコンテナを再起動
docker-compose restart postgres

# ログ確認
docker-compose logs postgres
```

### マイグレーションエラー
```bash
cd backend

# データベースをリセット
npx prisma migrate reset

# 再度マイグレーション
npx prisma migrate dev --name init

# シードデータ再投入
npm run prisma:seed
```

---

## 便利なコマンド

### 全て停止
```bash
# フロントエンド: Ctrl+C
# バックエンド: Ctrl+C
# Docker: docker-compose down
```

### 全て再起動
```bash
docker-compose restart postgres
cd backend && npm run dev
cd frontend && npm run dev
```

### データベースをリセット
```bash
cd backend
npx prisma migrate reset
npm run prisma:seed
```

---

## さらに詳しく知りたい方へ

- **全体概要**: [README.md](./README.md)
- **デプロイ方法**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **最終チェックリスト**: [FINAL_CHECKLIST.md](./FINAL_CHECKLIST.md)

---

**Happy Shift Managing! 📅✨**
