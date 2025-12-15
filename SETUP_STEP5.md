# ステップ5: シフトモデルのAPI & 店長用シフトカレンダー（基本）セットアップ完了

## 実装内容

### バックエンド
- シフト管理API (`src/routes/shifts.ts`)
  - GET `/api/shifts` - シフト一覧取得（期間・スタッフでフィルタ可能）
  - GET `/api/shifts/:id` - シフト詳細取得
  - POST `/api/shifts` - シフト作成（管理者のみ）
  - PUT `/api/shifts/:id` - シフト更新（管理者のみ）
  - DELETE `/api/shifts/:id` - シフト削除（管理者のみ）
- バリデーション（時刻形式チェック、スタッフ存在チェック）

### フロントエンド
- ShiftCalendarPage - 週表示のシフトカレンダー
  - 週単位の表示（月曜始まり）
  - 前週・次週・今週へのナビゲーション
  - スタッフごと・日付ごとのシフト表示
  - 確定/未確定の視覚的区別
  - 勤務時間の自動計算表示
  - 週間サマリー（総シフト数、確定数、未確定数）
- 日付ユーティリティ関数 (`utils/dateUtils.ts`)
- AdminDashboard更新 - シフトカレンダーへのリンク追加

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

### 2. シフトカレンダーにアクセス
ダッシュボードから「シフトを見る」ボタンをクリック
または直接 http://localhost:5173/admin/shifts にアクセス

**確認項目:**
- ✅ 今週のカレンダーが表示される
- ✅ スタッフごとの行が表示される
- ✅ 各スタッフの時給が表示される
- ✅ シフトがカード形式で表示される
- ✅ 確定シフトは青色、未確定は灰色で表示される
- ✅ 勤務時間（時間数）が表示される
- ✅ 配置場所（position）が表示される

### 3. 週のナビゲーション
- 「前の週」ボタンをクリック → 前週のシフトが表示される
- 「次の週」ボタンをクリック → 次週のシフトが表示される
- 「今週に戻る」リンクをクリック → 今週のシフトに戻る

### 4. 週間サマリー
カレンダー下部に表示される:
- 総シフト数
- 確定シフト数
- 未確定シフト数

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

### シフト一覧取得
```bash
# 全シフト取得
curl http://localhost:3001/api/shifts \
  -H "Authorization: Bearer $TOKEN"

# 期間指定でフィルタ
curl "http://localhost:3001/api/shifts?startDate=2024-01-01&endDate=2024-12-31" \
  -H "Authorization: Bearer $TOKEN"

# スタッフIDでフィルタ
curl "http://localhost:3001/api/shifts?staffId=スタッフのID" \
  -H "Authorization: Bearer $TOKEN"
```

### シフト作成
```bash
# スタッフIDは /api/staff から取得
STAFF_ID="スタッフのID"

curl -X POST http://localhost:3001/api/shifts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"staffId\": \"$STAFF_ID\",
    \"workDate\": \"2024-12-20\",
    \"startTime\": \"09:00\",
    \"endTime\": \"17:00\",
    \"position\": \"レジ\",
    \"isFixed\": false
  }"
```

### シフト更新
```bash
SHIFT_ID="シフトのID"

curl -X PUT http://localhost:3001/api/shifts/$SHIFT_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "startTime": "10:00",
    "endTime": "18:00",
    "isFixed": true
  }'
```

### シフト削除
```bash
curl -X DELETE http://localhost:3001/api/shifts/$SHIFT_ID \
  -H "Authorization: Bearer $TOKEN"
```

## カレンダー表示の仕様

### 週の範囲
- 月曜日から日曜日まで（ISO 8601準拠）

### シフトカードの色分け
- **青色（bg-blue-100）**: 確定済みシフト
- **灰色（bg-gray-100）**: 未確定シフト

### 表示情報
- スタッフ名
- 時給
- 勤務時間（開始 - 終了）
- 配置場所（あれば）
- 勤務時間数（小数点1桁）
- 確定フラグ

### 勤務時間の計算
例: 09:00 - 17:00 = 8.0時間

## トラブルシューティング

### シフトが表示されない場合
シードデータの日付が古い可能性があります。
```bash
cd backend

# データベースをリセット
npx prisma migrate reset

# シード再実行
npm run prisma:seed
```

または、APIを使って今週のシフトを手動で作成してください。

### 時刻のバリデーションエラー
時刻は `HH:MM` 形式（例: `09:00`, `17:30`）で入力してください。

### カレンダーのレイアウトが崩れる場合
ブラウザの幅を広げるか、横スクロールを使用してください。
最低推奨幅: 1024px
