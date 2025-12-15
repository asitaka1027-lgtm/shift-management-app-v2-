# ステップ3: 認証（ログイン・ログアウト・ロール）セットアップ完了

## 実装内容

### バックエンド
- JWT認証ミドルウェア (`src/middleware/auth.ts`)
- 認証API (`src/routes/auth.ts`)
  - POST `/api/auth/login` - ログイン
  - GET `/api/auth/me` - 現在のユーザー情報取得
  - POST `/api/auth/logout` - ログアウト
- ロールベースアクセス制御
  - `requireAdmin` - 管理者のみ
  - `requireStaff` - スタッフのみ

### フロントエンド
- AuthContext - 認証状態管理
- ProtectedRoute - 認証・権限チェック
- LoginPage - ログイン画面
- AdminDashboard - 管理者ダッシュボード
- StaffMyPage - スタッフマイページ

## 起動手順

```bash
# バックエンド（すでに起動している場合は再起動）
cd backend
npm run dev

# フロントエンド（別ターミナル）
cd frontend
npm install  # react-router-domが追加されているため再インストール
npm run dev
```

## 動作確認

### 1. ログインページにアクセス
http://localhost:5173/login

### 2. テストアカウントでログイン

**管理者でログイン:**
- メール: `admin@example.com`
- パスワード: `admin123`
- → 店長ダッシュボードにリダイレクト

**スタッフでログイン:**
- メール: `staff1@example.com`
- パスワード: `staff123`
- → スタッフマイページにリダイレクト

### 3. ロール制御の確認

- 管理者でログイン後、`/staff` にアクセス → `/admin` にリダイレクトされる
- スタッフでログイン後、`/admin` にアクセス → `/staff` にリダイレクトされる
- 未ログイン状態で `/admin` または `/staff` にアクセス → `/login` にリダイレクトされる

### 4. ログアウト

各ダッシュボード右上の「ログアウト」ボタンをクリック
→ ログインページにリダイレクト

## API テスト（curl）

### ログイン
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

レスポンス例:
```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "name": "店長 太郎",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

### 認証が必要なエンドポイント
```bash
# トークンを環境変数に保存
TOKEN="上記で取得したトークン"

# 現在のユーザー情報取得
curl http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer $TOKEN"

# 管理者専用エンドポイント
curl http://localhost:3001/api/admin/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

## トラブルシューティング

### フロントエンドでルーティングエラーが出る場合
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### トークンが保存されない場合
- ブラウザの開発者ツール → Application → Local Storage で確認
- トークンが存在するか確認

### CORS エラーが出る場合
- バックエンドの `cors()` ミドルウェアが正しく設定されているか確認
- フロントエンドの `vite.config.ts` でプロキシ設定が正しいか確認
