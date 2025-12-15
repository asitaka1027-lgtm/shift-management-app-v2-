# ステップ4: スタッフ管理（店長用）セットアップ完了

## 実装内容

### バックエンド
- スタッフ管理API (`src/routes/staff.ts`)
  - GET `/api/staff` - スタッフ一覧取得
  - GET `/api/staff/:id` - スタッフ詳細取得
  - PUT `/api/staff/:id` - スタッフ情報更新
  - DELETE `/api/staff/:id` - スタッフ削除（論理削除: isActive = false）
- 管理者のみアクセス可能（認証ミドルウェア + requireAdmin）
- バリデーション機能

### フロントエンド
- StaffListPage - スタッフ一覧画面
  - 全スタッフ表示
  - 在籍状況バッジ表示
  - 詳細ページへの遷移
- StaffDetailPage - スタッフ詳細・編集画面
  - 基本情報編集フォーム
  - リアルタイムバリデーション
  - 保存成功メッセージ
  - 退職処理機能
- AdminDashboard更新 - スタッフ一覧へのリンク追加

## 起動確認

バックエンドとフロントエンドが起動していることを確認してください。

```bash
# バックエンド（起動中であれば不要）
cd backend
npm run dev

# フロントエンド（起動中であれば不要）
cd frontend
npm run dev
```

## 動作確認

### 1. 管理者でログイン
http://localhost:5173/login

- メール: `admin@example.com`
- パスワード: `admin123`

### 2. スタッフ一覧ページにアクセス
ダッシュボードから「スタッフ一覧」ボタンをクリック
または直接 http://localhost:5173/admin/staff にアクセス

**確認項目:**
- ✅ 3名のスタッフが表示される
- ✅ 各スタッフの情報（名前、メール、雇用区分、時給、年収上限、希望週勤務時間）が表示される
- ✅ 在籍状況バッジが表示される

### 3. スタッフ詳細・編集ページ
いずれかのスタッフの「詳細・編集」ボタンをクリック

**確認項目:**
- ✅ スタッフ情報がフォームに表示される
- ✅ 各項目を編集できる
- ✅ 「保存」ボタンで更新できる
- ✅ 保存成功メッセージが表示される
- ✅ 更新後の情報がフォームに反映される

### 4. 編集機能のテスト

**時給を変更してみる:**
1. 時給を `1200` から `1300` に変更
2. 「保存」ボタンをクリック
3. 「スタッフ情報を更新しました」というメッセージが表示される
4. スタッフ一覧に戻って、時給が `1,300円` に更新されていることを確認

**雇用区分を変更してみる:**
1. 雇用区分を変更
2. 保存
3. スタッフ一覧で反映されていることを確認

### 5. 退職処理のテスト
1. スタッフ詳細ページで「退職処理」ボタンをクリック
2. 確認ダイアログで「OK」をクリック
3. スタッフ一覧ページに戻る
4. 該当スタッフのバッジが「退職」になっていることを確認

## API テスト（curl）

### 管理者でログインしてトークン取得
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

トークンを環境変数に保存:
```bash
TOKEN="上記で取得したトークン"
```

### スタッフ一覧取得
```bash
curl http://localhost:3001/api/staff \
  -H "Authorization: Bearer $TOKEN"
```

### スタッフ詳細取得
```bash
# スタッフIDは一覧から取得したIDを使用
STAFF_ID="スタッフのID"

curl http://localhost:3001/api/staff/$STAFF_ID \
  -H "Authorization: Bearer $TOKEN"
```

### スタッフ情報更新
```bash
curl -X PUT http://localhost:3001/api/staff/$STAFF_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "田中 花子（更新）",
    "hourlyWage": 1300
  }'
```

### スタッフ削除（論理削除）
```bash
curl -X DELETE http://localhost:3001/api/staff/$STAFF_ID \
  -H "Authorization: Bearer $TOKEN"
```

## バリデーションテスト

以下のケースでエラーメッセージが表示されることを確認:

1. **時給を負の数にする** → エラー
2. **年収上限を負の数にする** → エラー
3. **メールアドレスを既存のものに変更** → 「このメールアドレスは既に使用されています」

## トラブルシューティング

### スタッフ一覧が空の場合
```bash
cd backend
npm run prisma:seed
```

### 権限エラーが出る場合
- 管理者アカウントでログインしているか確認
- トークンが正しく保存されているか確認（開発者ツール → Application → Local Storage）

### 更新が反映されない場合
- ブラウザをリロード
- バックエンドのログを確認
