# Silkway Express: serverga joylash

Uchta domen kerak, hammasi bitta serverga qaraydi (DNS'da `A` yozuv):

| Domen | Nima |
| --- | --- |
| `silkway.uz`, `www.silkway.uz` | sayt (`frontend/dist`) |
| `crm.silkway.uz` | xodimlar uchun CRM (`crm/dist`) |
| `api.silkway.uz` | backend (5000-port), rasmlar (`/uploads`), WebSocket (`/socket.io/`) |

Boshqa domen ishlatsangiz, quyidagi hamma joyda `silkway.uz` ni almashtiring.

Server: Ubuntu 24.04, kamida 2 GB RAM, 20 GB disk.

## Boshlashdan oldin

- Eski `JWT_SECRET` va Supabase paroli git tarixida ochiq turibdi. Ularni **ishlatmang**, yangisini yarating, Supabase parolini almashtiring.
- Demo parollar (`admin123` va boshqalar) faqat development'da yaratiladi. Production'da seed faqat boss hisobini ochadi va parolni sizdan so'raydi.

## 1-usul: PM2 + Nginx (tavsiya)

### 1. Dasturlar

```bash
sudo apt update && sudo apt install -y nginx postgresql git certbot python3-certbot-nginx
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### 2. Baza

```bash
openssl rand -hex 24          # parol, nusxalab oling
sudo -u postgres createuser --pwprompt silkway
sudo -u postgres createdb --owner=silkway silkway
```

### 3. Kod va papkalar

```bash
sudo mkdir -p /var/www/silkway /var/lib/silkway/uploads
sudo chown -R $USER /var/www/silkway /var/lib/silkway
git clone <repo manzili> /var/www/silkway
```

Rasmlar loyiha papkasidan tashqarida turadi: kod yangilanganda yo'qolmaydi.

### 4. Backend

```bash
cd /var/www/silkway/backend
cp .env.example .env && chmod 600 .env && nano .env
```

```ini
NODE_ENV=production
PORT=5000
DATABASE_URL="postgresql://silkway:BAZA_PAROLI@localhost:5432/silkway?schema=public"
JWT_SECRET="..."        # openssl rand -base64 48
CORS_ORIGIN="https://silkway.uz,https://www.silkway.uz,https://crm.silkway.uz"
TRUST_PROXY=1
UPLOAD_DIR=/var/lib/silkway/uploads
TELEGRAM_BOT_TOKEN="..."
TELEGRAM_ADMIN_CHAT_ID="..."
```

`CORS_ORIGIN` da `localhost` yoki `*` qolsa, backend production'da ishga tushmaydi va sababini yozadi.

```bash
npm ci --omit=dev
npm run db:migrate
# Faqat birinchi marta: toifalar, demo mahsulotlar va boss hisobi
SEED_ADMIN_PHONE=+998XXXXXXXXX SEED_ADMIN_PASSWORD='kamida-10-belgi' npm run db:seed

cd /var/www/silkway
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup          # chiqargan buyrug'ini nusxalab bajaring
curl localhost:5000/api/health     # {"status":"ok"}
```

Seed 16 ta demo mahsulot qo'shadi. Kerak bo'lmasa, keyin CRM'da o'chiring.

### 5. Sayt va CRM

```bash
cd /var/www/silkway/frontend
echo 'VITE_API_BASE_URL=https://api.silkway.uz/api' > .env.production.local
npm ci && npm run build

cd ../crm
echo 'VITE_API_BASE_URL=https://api.silkway.uz/api' > .env.production.local
npm ci && npm run build
```

API manzili build paytida yoziladi: o'zgarsa, qayta build qilish kerak.

### 6. Nginx va HTTPS

```bash
sudo cp /var/www/silkway/deploy/nginx.conf /etc/nginx/sites-available/silkway
sudo ln -s /etc/nginx/sites-available/silkway /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx --redirect -d silkway.uz -d www.silkway.uz -d crm.silkway.uz -d api.silkway.uz

sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable
```

5000 (backend) va 5432 (baza) portlarini tashqariga ochmang.

### 7. Zaxira nusxa

```bash
crontab -e
0 3 * * * /var/www/silkway/deploy/backup.sh >> $HOME/silkway-backup.log 2>&1
```

Baza va rasmlar har kuni `~/silkway-backups` ga yoziladi, 14 kundan eskisi o'chadi. Vaqti-vaqti bilan boshqa kompyuterga ham ko'chiring.

Tiklash:

```bash
pm2 stop silkway-api
pg_restore --clean --if-exists --no-owner -d "postgresql://silkway:PAROL@localhost:5432/silkway" db-SANA.dump
tar -xzf uploads-SANA.tar.gz -C /var/lib/silkway/uploads
pm2 start silkway-api
```

### Yangilash

```bash
cd /var/www/silkway && ./deploy/backup.sh && git pull
(cd backend && npm ci --omit=dev && npm run db:migrate)
(cd frontend && npm ci && npm run build)
(cd crm && npm ci && npm run build)
pm2 reload silkway-api
```

## 2-usul: Docker

```bash
cp .env.example .env && nano .env
docker compose up -d --build
docker compose exec backend node prisma/seed.js      # faqat birinchi marta
```

Sayt `127.0.0.1:8080`, CRM `127.0.0.1:8081`, API `127.0.0.1:5000` da ochiladi. HTTPS uchun serverdagi Nginx kerak: `deploy/nginx.conf` dagi sayt va CRM bloklarida `root` va `location` o'rniga shu portlarga `proxy_pass` yozing. API bloki o'zgarmaydi.

## Mobil ilova

`Silkaway/eas.json` da uchta profil bor:

| Profil | Natija | Server manzili |
| --- | --- | --- |
| `preview` | sinov APK'si | ilova ichida o'zgartiriladi, `http://` ga ham ruxsat bor |
| `production-apk` | tarqatish uchun APK | faqat `https://api.silkway.uz/api` |
| `production` | Google Play uchun AAB | faqat `https://api.silkway.uz/api` |

```bash
cd Silkaway
npx eas-cli login
npx eas-cli build -p android --profile production
```

Bepul Expo hisobi kerak. EAS imzo kalitini o'zi yaratib saqlaydi: Google Play'dagi ilovani faqat shu kalit bilan yangilash mumkin, uni yo'qotmang.

## Tekshirish ro'yxati

- [ ] `https://api.silkway.uz/api/health` javobi `{"status":"ok"}`
- [ ] Saytda rasmlar ochiladi
- [ ] CRM'ga boss kiradi, qo'ng'iroqcha yangi buyurtmani sahifa yangilanmasdan ko'rsatadi
- [ ] CRM'da rasm yuklanadi (413 xatosi chiqsa: Nginx'dagi `client_max_body_size`)
- [ ] Telegram guruhga sinov xabari keladi (CRM → Telegram)
- [ ] `pm2 logs silkway-api` da xato yo'q
- [ ] Server o'chib yonganda hammasi o'zi ko'tariladi (`sudo reboot`)
- [ ] Zaxira nusxadan bir marta tiklab ko'rilgan
