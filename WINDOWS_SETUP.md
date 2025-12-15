# 🪟 Windows用セットアップガイド

このガイドでは、**Windows PC**でシフト管理アプリを起動する方法を説明します。

---

## 📋 事前準備（必須）

### 1. Node.jsのインストール確認

PowerShellで以下を実行：
```powershell
node --version
npm --version
```

**バージョン番号が表示されればOK！**

表示されない場合は、Node.jsをインストール：
👉 https://nodejs.org/ から最新版（LTS）をダウンロード

---

## 📥 ステップ1: プロジェクトをダウンロード

### オプションA: Gitを使う（推奨）

```powershell
cd C:\Users\sanor\Documents
git clone <リポジトリURL>
cd shift-management-app
```

### オプションB: ZIPファイルをダウンロード

1. プロジェクトのZIPファイルをダウンロード
2. 解凍して `C:\Users\sanor\Documents\shift-management-app` に配置

---

## 🔧 ステップ2: プロジェクトのセットアップ

### PowerShellを開いて以下を実行：

```powershell
# プロジェクトディレクトリに移動
cd C:\Users\sanor\Documents\shift-management-app

# バックエンドのセットアップ
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
cd ..

# フロントエンドのセットアップ
cd frontend
npm install
cd ..
```

**これで準備完了！** ⏱️ 数分かかります

---

## 🚀 ステップ3: アプリを起動

### PowerShell 1つ目：バックエンド起動

```powershell
cd C:\Users\sanor\Documents\shift-management-app\backend
npm run dev
```

**成功メッセージ:**
```
🚀 Server is running on http://localhost:3001
```

⚠️ **このウィンドウは閉じない！**

---

### PowerShell 2つ目：フロントエンド起動

**新しいPowerShellウィンドウを開いて：**

```powershell
cd C:\Users\sanor\Documents\shift-management-app\frontend
npm run dev
```

**成功メッセージ:**
```
➜  Local:   http://localhost:5173/
```

⚠️ **このウィンドウも閉じない！**

---

## 🌐 ステップ4: ブラウザでアクセス

ブラウザで以下を開く：
```
http://localhost:5173
```

---

## 🔑 ログイン情報

### 管理者アカウント
- メール: `admin@example.com`
- パスワード: `admin123`

### スタッフアカウント
- メール: `staff1@example.com`
- パスワード: `staff123`

---

## 🛑 停止方法

各PowerShellウィンドウで `Ctrl + C` を押す

---

## ❌ トラブルシューティング

### エラー: "指定されたパスが見つかりません"

プロジェクトがダウンロードされていません。ステップ1に戻る。

### エラー: "ポートが使用中"

```powershell
# ポート3001をクリア
netstat -ano | findstr :3001
taskkill /PID <プロセスID> /F

# ポート5173をクリア
netstat -ano | findstr :5173
taskkill /PID <プロセスID> /F
```

### エラー: "command not found"

Node.jsがインストールされていません。
👉 https://nodejs.org/ からインストール

---

## 📁 Windowsでの推奨フォルダ構成

```
C:\Users\sanor\Documents\
  └── shift-management-app\
      ├── backend\
      ├── frontend\
      └── README.md
```

---

## 💡 ヒント

- **PowerShellの開き方**: 
  - `Windows + X` → `Windows PowerShell`
  - または検索で「PowerShell」

- **ディレクトリの確認**:
  ```powershell
  pwd  # 現在のディレクトリを表示
  dir  # ファイル一覧を表示
  ```

- **パスの書き方**:
  - Windows: `C:\Users\sanor\Documents\shift-management-app`
  - Linux/Mac: `/home/user/shift-management-app` ← これは使えない！

---

## 🎯 次のステップ

1. ✅ Node.jsをインストール
2. ✅ プロジェクトをダウンロード
3. ✅ `npm install` でセットアップ
4. ✅ 2つのPowerShellで起動
5. ✅ ブラウザでアクセス

---

**困ったことがあれば、エラーメッセージをそのままコピーして教えてください！**
