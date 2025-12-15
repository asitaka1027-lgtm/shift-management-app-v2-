#!/bin/bash

# シフト管理アプリ起動スクリプト

echo "========================================="
echo "  シフト管理アプリ - 起動スクリプト"
echo "========================================="
echo ""

# プロジェクトディレクトリに移動
cd /home/user/shift-management-app

# 既存のプロセスを停止
echo "🛑 既存のプロセスを停止中..."
lsof -ti:3001 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null
sleep 1

# バックエンド起動
echo "🖥  バックエンドサーバーを起動中..."
cd backend
nohup npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "   PID: $BACKEND_PID"
sleep 3

# バックエンドの起動確認
if curl -s http://localhost:3001/api/health > /dev/null; then
    echo "   ✅ バックエンドサーバー起動成功"
else
    echo "   ❌ バックエンドサーバー起動失敗"
    echo "   ログを確認: cat ../backend.log"
    exit 1
fi

# フロントエンド起動
echo ""
echo "🎨 フロントエンドサーバーを起動中..."
cd ../frontend
nohup npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   PID: $FRONTEND_PID"
sleep 3

# フロントエンドの起動確認
if curl -s http://localhost:5173 > /dev/null; then
    echo "   ✅ フロントエンドサーバー起動成功"
else
    echo "   ❌ フロントエンドサーバー起動失敗"
    echo "   ログを確認: cat ../frontend.log"
fi

echo ""
echo "========================================="
echo "  🎉 起動完了！"
echo "========================================="
echo ""
echo "📱 アプリにアクセス:"
echo "   http://localhost:5173"
echo ""
echo "🔑 テストアカウント:"
echo "   【管理者】"
echo "   メール: admin@example.com"
echo "   パスワード: admin123"
echo ""
echo "   【スタッフ】"
echo "   メール: staff1@example.com"
echo "   パスワード: staff123"
echo ""
echo "📋 ログ確認:"
echo "   バックエンド: tail -f /home/user/shift-management-app/backend.log"
echo "   フロントエンド: tail -f /home/user/shift-management-app/frontend.log"
echo ""
echo "🛑 停止する場合:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""
