# プロジェクトサマリー

## 📋 プロジェクト概要

**シフト管理Webアプリケーション** - スタッフのシフト管理と年収の壁を可視化するフルスタックWebアプリ

### 主な特徴
- 🎨 **直感的なUI/UX**: ドラッグ&ドロップでシフト編集、視認性の高いカレンダー表示
- 💰 **年収の壁管理**: リアルタイム計算、進捗の可視化（安全/注意/危険ゾーン）
- 👥 **役割別アクセス**: 管理者（全権限）とスタッフ（自分のシフトのみ）
- 🔒 **セキュア**: JWT認証、パスワードハッシュ化、ロールベースアクセス制御

---

## 🛠 技術スタック

| カテゴリ | 技術 |
|----------|------|
| **フロントエンド** | React 18, TypeScript, Vite, Tailwind CSS |
| **バックエンド** | Node.js, Express, TypeScript |
| **データベース** | PostgreSQL, Prisma ORM |
| **認証** | JWT, bcryptjs |
| **UI/UX** | React DnD, React Hot Toast |
| **開発環境** | Docker Compose, ESLint, ts-node |

---

## 📊 データベース設計

### User（ユーザー）
```prisma
id: Int @id @default(autoincrement())
name: String
email: String @unique
passwordHash: String
role: Role (ADMIN | STAFF)
createdAt: DateTime
updatedAt: DateTime
```

### StaffProfile（スタッフ詳細）
```prisma
id: Int @id @default(autoincrement())
userId: Int @unique
employmentType: String (正社員 | パート | アルバイト)
hourlyWage: Decimal
annualIncomeLimit: Decimal
isActive: Boolean
preferredWeeklyHours: Int?
```

### Shift（シフト）
```prisma
id: Int @id @default(autoincrement())
staffId: Int
workDate: DateTime
startTime: String (HH:mm)
endTime: String (HH:mm)
position: String
isFixed: Boolean
hoursWorked: Decimal
```

### RequiredStaffSetting（必要人数設定）
```prisma
id: Int @id @default(autoincrement())
weekday: Int (0=日曜, 6=土曜)
timeSlot: String (朝/昼/夕/夜)
requiredCount: Int
```

---

## 🎯 主要機能

### 1. 認証・権限管理
- JWT認証（有効期限7日）
- ロールベースアクセス制御（ADMIN / STAFF）
- 保護ルート実装
- 自動リダイレクト（ロール別）

### 2. スタッフ管理（管理者のみ）
- ✅ スタッフ一覧表示
- ✅ スタッフ詳細・編集（時給、雇用区分、年収上限）
- ✅ メールアドレス重複チェック
- ✅ 在籍管理（isActive）

### 3. シフト管理（管理者のみ）
- ✅ 週次カレンダー表示（月曜始まり）
- ✅ シフト作成・編集・削除
- ✅ ドラッグ&ドロップでシフト移動
- ✅ 必要人数vs実人数の可視化
  - 🔴 不足: 赤色表示
  - 🟢 適正: 緑色表示
  - 🟡 過多: 黄色表示
- ✅ 確定/未確定シフトの区別表示

### 4. 年収管理（管理者のみ）
- ✅ スタッフ別年収情報表示
- ✅ 年収計算
  - 累計支給額（当年確定分）
  - 予定支給額（今後の確定シフト）
  - 予測年収（累計+予定）
- ✅ 年収の壁ゾーン判定
  - 🟢 安全ゾーン（<80%）
  - 🟡 注意ゾーン（80-95%）
  - 🔴 危険ゾーン（≥95%）
- ✅ プログレスバー表示
- ✅ リアルタイム更新（シフト追加・編集時）
- ✅ 年収管理専用ページ
- ✅ シフトカレンダーのサイドパネル表示

### 5. スタッフマイページ
- ✅ プロフィール表示
- ✅ 週次シフトカレンダー（自分のみ）
- ✅ 週間サマリー
  - 勤務日数
  - 総勤務時間
  - 予定給与
- ✅ 週ナビゲーション
- ✅ 管理者ページへのアクセス制限

### 6. エラーハンドリング & UI
- ✅ グローバルエラーバウンダリ
- ✅ APIエラーハンドリング
- ✅ ローディングスピナー
- ✅ トースト通知（成功/エラー）
- ✅ バリデーションエラー表示
- ✅ 再試行機能

---

## 📁 ファイル構成

```
shift-management-app/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.ts          # 認証API
│   │   │   ├── staff.ts         # スタッフ管理API
│   │   │   ├── shifts.ts        # シフト管理API
│   │   │   ├── required-staff.ts # 必要人数API
│   │   │   └── income.ts        # 年収計算API
│   │   ├── middleware/
│   │   │   ├── auth.ts          # JWT認証ミドルウェア
│   │   │   └── errorHandler.ts # エラーハンドリング
│   │   └── index.ts             # エントリーポイント
│   ├── prisma/
│   │   ├── schema.prisma        # DBスキーマ定義
│   │   └── seed.ts              # シードデータ
│   ├── .env                     # 環境変数
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ErrorBoundary.tsx      # エラー境界
│   │   │   ├── ErrorMessage.tsx       # エラー表示
│   │   │   ├── LoadingSpinner.tsx     # ローディング
│   │   │   ├── ProtectedRoute.tsx     # 保護ルート
│   │   │   ├── ShiftModal.tsx         # シフト編集モーダル
│   │   │   ├── IncomePanel.tsx        # 年収情報パネル
│   │   │   └── Toast.tsx              # トースト通知
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx          # ログインページ
│   │   │   ├── AdminDashboard.tsx     # 管理者ダッシュボード
│   │   │   ├── StaffListPage.tsx      # スタッフ一覧
│   │   │   ├── StaffDetailPage.tsx    # スタッフ詳細・編集
│   │   │   ├── ShiftCalendarPage.tsx  # シフトカレンダー
│   │   │   ├── IncomeManagementPage.tsx # 年収管理
│   │   │   └── StaffMyPage.tsx        # スタッフマイページ
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx        # 認証コンテキスト
│   │   ├── hooks/
│   │   │   ├── useToast.ts            # トーストフック
│   │   │   └── useAsync.ts            # 非同期処理フック
│   │   ├── utils/
│   │   │   ├── dateUtils.ts           # 日付ユーティリティ
│   │   │   ├── errorHandler.ts        # エラー処理
│   │   │   └── api.ts                 # API クライアント
│   │   ├── App.tsx                    # メインアプリ
│   │   └── main.tsx                   # エントリーポイント
│   ├── tailwind.config.js
│   └── package.json
│
├── docker-compose.yml             # Docker設定
├── README.md                      # 全体概要
├── QUICKSTART.md                  # クイックスタート
├── DEPLOYMENT.md                  # デプロイガイド
├── FINAL_CHECKLIST.md             # 最終チェックリスト
└── PROJECT_SUMMARY.md             # このファイル
```

---

## 🚀 起動方法（簡易版）

### 1. データベース起動
```bash
docker-compose up -d
```

### 2. バックエンド起動
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

### 3. フロントエンド起動
```bash
cd frontend
npm install
npm run dev
```

### 4. アクセス
- **フロントエンド**: http://localhost:5173
- **バックエンドAPI**: http://localhost:3001
- **管理者**: admin@example.com / admin123
- **スタッフ**: staff1@example.com / staff123

詳細は [QUICKSTART.md](./QUICKSTART.md) を参照

---

## 📊 API エンドポイント

### 認証
- `POST /api/auth/login` - ログイン
- `GET /api/auth/me` - ユーザー情報取得
- `POST /api/auth/logout` - ログアウト

### スタッフ管理（管理者のみ）
- `GET /api/staff` - スタッフ一覧
- `GET /api/staff/:id` - スタッフ詳細
- `PUT /api/staff/:id` - スタッフ更新
- `DELETE /api/staff/:id` - スタッフ削除

### シフト管理
- `GET /api/shifts` - シフト一覧（クエリパラメータで絞り込み）
- `GET /api/shifts/:id` - シフト詳細
- `POST /api/shifts` - シフト作成
- `PUT /api/shifts/:id` - シフト更新
- `DELETE /api/shifts/:id` - シフト削除

### 必要人数設定（管理者のみ）
- `GET /api/required-staff` - 設定一覧
- `POST /api/required-staff` - 設定作成
- `PUT /api/required-staff/:id` - 設定更新

### 年収管理
- `GET /api/income/staff/:staffId` - スタッフ別年収情報
- `GET /api/income/all` - 全スタッフ年収情報

---

## 🎨 UI/UX設計

### デザイン原則
- ✅ **視認性**: 標準フォントサイズ（16px base）、十分なスペーシング
- ✅ **直感性**: ドラッグ&ドロップ、「+」ボタン、カード型UI
- ✅ **フィードバック**: トースト通知、ローディング表示、色分け
- ✅ **アクセシビリティ**: タッチターゲット最小44px、コントラスト比確保

### カラーパレット
- **プライマリ**: Blue 600 (`#2563eb`)
- **成功**: Green 500 (`#10b981`)
- **警告**: Yellow 500 (`#eab308`)
- **危険**: Red 500 (`#ef4444`)
- **背景**: Gray 50 (`#f9fafb`)
- **テキスト**: Gray 900 (`#111827`)

### タイポグラフィ
- **Base**: 16px (1rem)
- **Small**: 15px (0.9375rem)
- **Large**: 18px (1.125rem)
- **Heading**: 20px, 24px, 30px

---

## 🔒 セキュリティ

### 実装済み
- ✅ パスワードハッシュ化（bcryptjs、saltRounds=10）
- ✅ JWT認証（HS256、有効期限7日）
- ✅ ロールベースアクセス制御（RBAC）
- ✅ CORS設定
- ✅ 環境変数による機密情報管理
- ✅ SQL injection対策（Prisma ORM使用）
- ✅ XSS対策（React自動エスケープ）

### 本番環境で追加すべき対策
- [ ] HTTPS/TLS証明書
- [ ] レート制限（rate limiting）
- [ ] CSRFトークン
- [ ] セキュリティヘッダー（Helmet.js）
- [ ] 入力サニタイゼーション強化
- [ ] ログ監視・アラート

---

## 📈 パフォーマンス

### 最適化済み
- ✅ Prismaによる効率的なクエリ
- ✅ データベースインデックス（email, workDate, staffId）
- ✅ React.memoによるコンポーネント最適化
- ✅ Viteによる高速ビルド
- ✅ Tree shaking（未使用コード削除）

### さらなる最適化案
- [ ] サーバーサイドキャッシング（Redis）
- [ ] CDN利用
- [ ] 画像最適化
- [ ] コード分割（React.lazy）
- [ ] Service Worker（PWA化）

---

## 🧪 テスト戦略

### 実装されていない（今後の課題）
- [ ] ユニットテスト（Jest, React Testing Library）
- [ ] 統合テスト（Supertest）
- [ ] E2Eテスト（Playwright, Cypress）
- [ ] API契約テスト（Pact）

### 手動テストチェックリスト
詳細は [FINAL_CHECKLIST.md](./FINAL_CHECKLIST.md) を参照

---

## 🚢 デプロイ

### 対応プラットフォーム
- ✅ Heroku（最も簡単）
- ✅ DigitalOcean（バランス型）
- ✅ AWS (EC2 + RDS)（スケーラブル）
- ✅ Vercel（フロントエンドのみ）+ Heroku（バックエンド）

詳細は [DEPLOYMENT.md](./DEPLOYMENT.md) を参照

---

## 🔮 将来の拡張案

### 短期（1-3ヶ月）
- [ ] メール通知機能（シフト確定、変更通知）
- [ ] CSV/Excelエクスポート
- [ ] カレンダー月次表示
- [ ] シフトテンプレート機能

### 中期（3-6ヶ月）
- [ ] シフト申請・承認ワークフロー
- [ ] スマートフォンアプリ（React Native）
- [ ] 複数事業所対応
- [ ] ダッシュボード統計機能

### 長期（6-12ヶ月）
- [ ] 勤怠打刻機能
- [ ] 給与計算・明細発行
- [ ] AIによるシフト最適化提案
- [ ] 多言語対応（i18n）

---

## 👥 ターゲットユーザー

### プライマリユーザー
- **飲食店・小売店の管理者**: スタッフシフト管理、人件費管理
- **人事担当者**: 年収の壁対応、労務管理

### セカンダリユーザー
- **パート・アルバイトスタッフ**: 自分のシフト確認、給与予測

---

## 📞 サポート

### 問題が発生した場合
1. [QUICKSTART.md](./QUICKSTART.md) のトラブルシューティングを確認
2. [FINAL_CHECKLIST.md](./FINAL_CHECKLIST.md) の動作確認項目をチェック
3. GitHubのIssuesで報告

---

## 📝 ライセンス

MIT License

---

## 🙏 謝辞

このプロジェクトは以下の優れたオープンソースプロジェクトを使用しています：
- React, TypeScript, Node.js, Express, Prisma, PostgreSQL, Tailwind CSS, Vite

---

**プロジェクト作成日**: 2025年
**最終更新**: ステップ9完了時
**ステータス**: ✅ 全機能実装完了、本番デプロイ可能
