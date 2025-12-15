# ステップ2: DBスキーマ & Prisma セットアップ手順

## 実行コマンド

```bash
# 1. バックエンドディレクトリに移動
cd backend

# 2. 依存関係を再インストール（Prismaを含む）
npm install

# 3. Prisma Clientを生成
npx prisma generate

# 4. データベースマイグレーション実行
npx prisma migrate dev --name init

# 5. シードデータ投入
npm run prisma:seed

# 6. サーバー再起動
npm run dev
```

## 動作確認

### 1. ヘルスチェック
```bash
curl http://localhost:3001/api/health
```

期待される結果:
```json
{
  "status": "ok",
  "message": "Shift Management API is running",
  "timestamp": "..."
}
```

### 2. ユーザー一覧取得
```bash
curl http://localhost:3001/api/users
```

期待される結果: 4人のユーザー（管理者1名、スタッフ3名）の配列が返る

### 3. Prisma Studio（GUI）で確認
```bash
npm run prisma:studio
```
→ http://localhost:5555 でデータベースの中身を確認できます

## 作成されたテーブル

1. **users** - ログインユーザー情報
2. **staff_profiles** - スタッフプロフィール（時給、年収上限など）
3. **shifts** - シフトデータ
4. **required_staff_settings** - 必要人数設定

## テストアカウント

| 役割 | メールアドレス | パスワード |
|------|---------------|-----------|
| 管理者 | admin@example.com | admin123 |
| スタッフ1 | staff1@example.com | staff123 |
| スタッフ2 | staff2@example.com | staff123 |
| スタッフ3 | staff3@example.com | staff123 |

## トラブルシューティング

### マイグレーションエラーが出た場合
```bash
# データベースをリセット
npx prisma migrate reset

# 再度マイグレーション
npx prisma migrate dev --name init

# シード再実行
npm run prisma:seed
```

### PostgreSQLに接続できない場合
```bash
# Dockerコンテナの状態確認
docker-compose ps

# 起動していない場合
docker-compose up -d

# ログ確認
docker-compose logs postgres
```
