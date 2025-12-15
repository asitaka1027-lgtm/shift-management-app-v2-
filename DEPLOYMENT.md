# デプロイガイド

## 本番環境へのデプロイ手順

### 1. 環境変数の設定

#### バックエンド (.env)
```env
# 本番環境用データベースURL
DATABASE_URL="postgresql://username:password@host:5432/dbname"

# JWT秘密鍵（強力なランダム文字列を生成）
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# ポート番号
PORT=3001

# Node環境
NODE_ENV=production

# フロントエンドURL（CORS設定用）
FRONTEND_URL="https://your-domain.com"
```

#### フロントエンド (.env.production)
```env
# バックエンドAPIのURL
VITE_API_URL=https://api.your-domain.com
```

### 2. データベースのセットアップ

#### 本番データベースの作成
```bash
# PostgreSQLに接続
psql -U postgres

# データベース作成
CREATE DATABASE shift_management;

# ユーザー作成と権限付与
CREATE USER shift_user WITH PASSWORD 'your-secure-password';
GRANT ALL PRIVILEGES ON DATABASE shift_management TO shift_user;
```

#### マイグレーション実行
```bash
cd backend

# Prismaクライアント生成
npx prisma generate

# マイグレーション実行
npx prisma migrate deploy

# 初期データ投入（必要に応じて）
npm run prisma:seed
```

### 3. バックエンドのビルドとデプロイ

```bash
cd backend

# 依存パッケージのインストール
npm ci --production=false

# TypeScriptビルド
npm run build

# 本番サーバーで起動
NODE_ENV=production npm start
```

#### PM2を使用した運用（推奨）
```bash
# PM2のインストール
npm install -g pm2

# アプリケーション起動
pm2 start dist/index.js --name shift-management-api

# 自動起動設定
pm2 startup
pm2 save
```

### 4. フロントエンドのビルドとデプロイ

```bash
cd frontend

# 依存パッケージのインストール
npm ci

# 本番ビルド
npm run build

# distフォルダが生成される
```

#### 静的ホスティング（Vercel、Netlify等）
```bash
# Vercelの例
npm install -g vercel
vercel --prod
```

#### Nginxでホスティング
```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/shift-management/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 5. HTTPS設定（Let's Encrypt）

```bash
# Certbotのインストール
sudo apt-get install certbot python3-certbot-nginx

# SSL証明書の取得
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 自動更新設定
sudo certbot renew --dry-run
```

### 6. Docker Composeでのデプロイ

#### docker-compose.prod.yml
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: shift_user
      POSTGRES_PASSWORD: your-secure-password
      POSTGRES_DB: shift_management
    volumes:
      - postgres-data:/var/lib/postgresql/data
    restart: always
    networks:
      - app-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    environment:
      DATABASE_URL: postgresql://shift_user:your-secure-password@postgres:5432/shift_management
      JWT_SECRET: your-super-secret-jwt-key
      NODE_ENV: production
    ports:
      - "3001:3001"
    depends_on:
      - postgres
    restart: always
    networks:
      - app-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    restart: always
    networks:
      - app-network

volumes:
  postgres-data:

networks:
  app-network:
    driver: bridge
```

#### Dockerfile.prod (Backend)
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci --production=false
RUN npx prisma generate

COPY . .

RUN npm run build

ENV NODE_ENV=production

EXPOSE 3001

CMD ["npm", "start"]
```

#### Dockerfile.prod (Frontend)
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 7. 監視とログ

#### PM2モニタリング
```bash
# リアルタイム監視
pm2 monit

# ログ確認
pm2 logs shift-management-api

# ステータス確認
pm2 status
```

#### Nginxログ
```bash
# アクセスログ
tail -f /var/log/nginx/access.log

# エラーログ
tail -f /var/log/nginx/error.log
```

### 8. バックアップ

#### データベースバックアップ
```bash
# バックアップスクリプト
#!/bin/bash
BACKUP_DIR="/backups/postgres"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

pg_dump -U shift_user -h localhost shift_management > $BACKUP_DIR/backup_$DATE.sql

# 古いバックアップを削除（30日以上前）
find $BACKUP_DIR -type f -mtime +30 -delete
```

#### 定期バックアップ（crontab）
```bash
# crontabを編集
crontab -e

# 毎日深夜2時にバックアップ
0 2 * * * /path/to/backup-script.sh
```

### 9. セキュリティチェックリスト

- [ ] 環境変数に強力な秘密鍵を設定
- [ ] データベースパスワードを複雑なものに変更
- [ ] HTTPS証明書を設定
- [ ] CORS設定を本番ドメインに限定
- [ ] データベースへの直接アクセスを制限
- [ ] ファイアウォール設定
- [ ] 定期的なセキュリティアップデート
- [ ] ログ監視の設定

### 10. パフォーマンスチューニング

#### PostgreSQL設定
```sql
-- 接続プール設定
ALTER SYSTEM SET max_connections = 100;

-- 共有バッファ（メモリの25%）
ALTER SYSTEM SET shared_buffers = '4GB';

-- ワークメモリ
ALTER SYSTEM SET work_mem = '16MB';

-- 設定の再読み込み
SELECT pg_reload_conf();
```

#### Nginx設定
```nginx
# gzip圧縮
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;

# キャッシュ設定
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 11. トラブルシューティング

#### アプリケーションが起動しない
```bash
# ログ確認
pm2 logs --lines 100

# ポート使用状況確認
sudo netstat -tlnp | grep 3001

# データベース接続確認
psql -U shift_user -h localhost -d shift_management
```

#### データベース接続エラー
```bash
# PostgreSQL状態確認
sudo systemctl status postgresql

# 接続テスト
pg_isready -h localhost -p 5432
```

## クラウドプロバイダー別デプロイ

### Heroku
```bash
# Herokuアプリ作成
heroku create shift-management-app

# PostgreSQLアドオン追加
heroku addons:create heroku-postgresql:hobby-dev

# 環境変数設定
heroku config:set JWT_SECRET=your-secret

# デプロイ
git push heroku main

# マイグレーション実行
heroku run npx prisma migrate deploy
```

### AWS (EC2 + RDS)
1. EC2インスタンス作成（Ubuntu 22.04）
2. RDS PostgreSQLインスタンス作成
3. セキュリティグループ設定
4. 上記のデプロイ手順に従う

### DigitalOcean
1. Droplet作成（Node.js環境）
2. Managed PostgreSQL作成
3. ドメイン設定
4. 上記のデプロイ手順に従う

## まとめ

このガイドに従うことで、シフト管理アプリを本番環境に安全にデプロイできます。セキュリティとパフォーマンスを常に意識し、定期的な監視とメンテナンスを行ってください。
