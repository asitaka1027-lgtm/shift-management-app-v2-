# 🚀 シフト管理アプリ - 起動方法

## ✅ セットアップ完了済み

以下のセットアップが完了しています：
- ✅ バックエンドの依存パッケージインストール
- ✅ データベース作成（SQLite）
- ✅ テストデータ投入
- ✅ フロントエンドの依存パッケージインストール

---

## 🎯 簡単起動（推奨）

### 方法1: 起動スクリプトを使用

```bash
cd /home/user/shift-management-app
./START_APP.sh
```

これで両方のサーバーが自動起動します！

---

## 📝 手動起動

### ターミナル1: バックエンド起動

```bash
cd /home/user/shift-management-app/backend
npm run dev
```

### ターミナル2: フロントエンド起動

```bash
cd /home/user/shift-management-app/frontend
npm run dev
```

---

## 🌐 アクセス方法

アプリが起動したら、ブラウザで以下にアクセス：

**http://localhost:5173**

---

## 🔑 ログイン情報

### 管理者アカウント
- **メール**: `admin@example.com`
- **パスワード**: `admin123`
- **できること**: 全機能（スタッフ管理、シフト作成、年収管理）

### スタッフアカウント
- **メール**: `staff1@example.com`
- **パスワード**: `staff123`
- **できること**: 自分のシフト閲覧のみ

他のスタッフ:
- `staff2@example.com` / `staff123`
- `staff3@example.com` / `staff123`

---

## 🛑 アプリの停止方法

### スクリプトで起動した場合:
```bash
# プロセスIDを確認
ps aux | grep -E "npm run dev|tsx"

# プロセスを停止
kill <PID>
```

### 手動起動した場合:
各ターミナルで `Ctrl + C` を押す

---

## 🔧 トラブルシューティング

### ポートが既に使用中
```bash
# ポート3001（バックエンド）を解放
lsof -ti:3001 | xargs kill -9

# ポート5173（フロントエンド）を解放
lsof -ti:5173 | xargs kill -9
```

### データベースをリセットしたい
```bash
cd /home/user/shift-management-app/backend
rm prisma/dev.db
npx prisma migrate dev --name init
npm run prisma:seed
```

### バックエンドが起動しない
```bash
cd /home/user/shift-management-app/backend
npm run build
npm run dev
```

### フロントエンドが起動しない
```bash
cd /home/user/shift-management-app/frontend
rm -rf node_modules
npm install
npm run dev
```

---

## 📊 起動確認

### バックエンドの確認
```bash
curl http://localhost:3001/api/health
```

正常な場合の出力:
```json
{
  "status": "ok",
  "message": "Shift Management API is running",
  "timestamp": "2024-..."
}
```

### フロントエンドの確認
ブラウザで http://localhost:5173 にアクセスしてログイン画面が表示されればOK

---

## 📝 ログの確認

起動スクリプトを使用した場合、ログファイルが作成されます：

```bash
# バックエンドログ
tail -f /home/user/shift-management-app/backend.log

# フロントエンドログ
tail -f /home/user/shift-management-app/frontend.log
```

---

## 🎉 これで準備完了！

アプリが起動したら、管理者アカウントでログインして以下を試してみてください：

1. **スタッフ管理**: スタッフの時給や年収上限を編集
2. **シフトカレンダー**: シフトをドラッグ&ドロップで作成・移動
3. **年収管理**: スタッフごとの年収進捗を確認
4. **スタッフマイページ**: スタッフアカウントでログインして自分のシフトを確認

---

## 📚 詳細ドキュメント

- **[START_HERE.md](./START_HERE.md)** - プロジェクト全体のナビゲーション
- **[README.md](./README.md)** - 機能詳細、技術スタック
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - API仕様、設計詳細

---

**Happy Shift Managing! 📅✨**
