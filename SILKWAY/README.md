# Silkway Express

Bitta PostgreSQL bazasi va bitta Node.js backend ustida to'rtta ilova:

| Papka | Nima | Manzil |
|---|---|---|
| `backend/` | API: Node.js, Express 5, Prisma 7, PostgreSQL, Socket.IO, Telegram bot | http://localhost:5000 |
| `frontend/` | Sayt: mijoz va sotuvchi (React, Vite, Tailwind; uz, ru, en, zh) | http://localhost:5173 |
| `crm/` | CRM: faqat menejer va boss | http://localhost:5174 |
| `Silkaway/` | Mobil ilova: mijoz va sotuvchi (React Native, Expo) | Expo Go yoki http://localhost:8081 |

## Ishga tushirish

Kerak: Node.js 22.12+ va Docker (yoki o'zingizning PostgreSQL). Har bir papkada alohida terminal oching.

### 1. Backend

```bash
cd backend
npm install
docker compose up -d
```

`.env.example` dan `.env` nusxasini yarating (Windows: `copy .env.example .env`) va `JWT_SECRET` ni to'ldiring:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

```bash
npm run db:setup   # migratsiya + boshlang'ich ma'lumotlar
npm run dev
```

Swagger: http://localhost:5000/api/docs

### 2. Sayt va CRM

```bash
cd frontend        # keyin alohida terminalda: cd crm
npm install
npm run dev
```

### 3. Mobil ilova

```bash
cd Silkaway
npm install
npx expo start
```

Telefonda Expo Go bilan QR kodni skanerlang. Telefon va kompyuter bitta Wi-Fi tarmog'ida bo'lsin: ilova backendni shu kompyuterning 5000-portidan qidiradi, shuning uchun firewall uni to'smasin. Backend WSL ichida ishlasa, telefon uni ko'rmasligi mumkin, shu holda hammasini Windows'da ishga tushiring.
Brauzerda ko'rish: `npm run web`. Do'konga chiqariladigan build uchun `EXPO_PUBLIC_API_URL` (HTTPS) shart, `.env.example` ga qarang.

### Demo hisoblar (faqat development)

| Rol | Telefon | Parol | Qayerdan kiradi |
|---|---|---|---|
| Boss | +998 90 000 00 00 | admin123 | CRM |
| Menejer | +998 90 111 22 33 | manager123 | CRM |
| Sotuvchi | +998 90 222 33 44 | seller123 | Sayt, mobil |
| Mijoz | +998 90 123 45 67 | password123 | Sayt, mobil |

Production'da `NODE_ENV=production` va `SEED_ADMIN_PASSWORD` (kamida 10 belgi) shart, bossdan boshqa demo hisoblar yaratilmaydi.

## Serverga joylash va Android APK

- Serverga joylash (PM2 + Nginx yoki Docker), zaxira nusxa: [DEPLOY.md](DEPLOY.md).
- APK yig'ish (JDK 17 va Android SDK kerak):

```bash
cd Silkaway
npm install
npx expo prebuild --platform android
cd android
EXPO_PUBLIC_PREVIEW=1 EXPO_PUBLIC_API_URL=http://KOMPYUTER_IP:5000/api ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a
```

Natija: `android/app/build/outputs/apk/release/app-release.apk`. Bu sinov APK'si: Expo'ning ochiq debug kaliti bilan imzolanadi, `http://` ga ruxsat beradi, server manzili ilovadan o'zgartiriladi. Mijozlarga tarqatish va Google Play uchun `eas.json` dagi `production-apk` va `production` profillarini ishlating.
`prebuild` `package.json` dagi `android` va `ios` buyruqlarini `expo run:...` ga o'zgartiradi, bu xato emas.

## Rollar

- **Mijoz**: savat, buyurtma (50% avans yoki to'liq to'lov), jonli kuzatuv, sharh, profil va manzillar.
- **Sotuvchi** (saytda `/seller`, mobilda Profil → Sotuvchi kabineti): o'z mahsulotlari, qoldiq, o'z buyurtmalari. Mijoz ariza beradi, boss CRM'da tasdiqlaydi. Xaridorning telefoni va manzili sotuvchiga ko'rinmaydi.
- **Menejer** (CRM): buyurtma va holatlar, kuryer, treking kodi, mahsulot, toifa, ombor va qoldiq, mijozlar.
- **Boss** (CRM): qo'shimcha moliya, sotuvchilar, menejerlar va ularning amallari, yetkazish tariflari, tillar, Telegram sozlamalari.

Ruxsat serverda tekshiriladi (`backend/src/lib/route.js`: `auth: 'user' | 'seller' | 'staff' | 'boss'`).

## Qoidalar

- Buyurtma holatlari: New Order → Confirmed → Packed at Warehouse → Out for Delivery → Delivered (yoki Cancelled). Har bir o'zgarish tarixga yoziladi.
- Buyurtma tarkibi serverdagi savatdan olinadi; summa, yetkazish narxi va avans serverda hisoblanadi. Buyurtma ombor qoldig'ini kamaytiradi, bekor qilinsa qaytaradi.
- Yetkazish narxi va bepul yetkazish chegarasi CRM → Tariflar va tillar bo'limida: umumiy va har bir viloyat uchun alohida.
- Sharhni faqat mahsulotni qabul qilgan (Delivered) xaridor yozadi, har bir mahsulotga bittadan.
- Foyda taxminiy: tovar summasi × buyurtma paytidagi foiz. Foizlarni boss belgilaydi, boshida 0.
- Har bir mahsulot bitta omborda turadi. Rasm CRM, sayt va mobil ilovadan yuklanadi (JPG, PNG, WebP; 8 MB gacha, bittada 8 tagacha) yoki havola bilan qo'shiladi. Server uni WebP'ga o'tkazib `backend/uploads` ga saqlaydi. Bazada `/uploads/...` turadi, domenni har bir ilova o'zi qo'shadi, shuning uchun domen o'zgarsa bazaga tegish shart emas.

## Telegram bot (ixtiyoriy)

Token bo'lmasa backend ogohlantirish yozadi va botsiz ishlayveradi.

1. @BotFather'da bot yarating, tokenni `backend/.env` dagi `TELEGRAM_BOT_TOKEN` ga yozing va backendni qayta ishga tushiring.
2. Botga `/start` yozing: u chat ID ni aytadi. Uni `TELEGRAM_ADMIN_CHAT_ID` ga yozing va yana qayta ishga tushiring.

Buyruqlar: `/stats`, `/orders`. Yangi buyurtma, holat o'zgarishi va kam qoldiq (5 va undan kam) o'zi keladi.
Guruh ID si berilsa, guruhdagi hamma buyurtma holatini o'zgartira oladi. Bitta token bilan faqat bitta backend ishlasin.

## Tillar

Mahsulot va toifa matnlari bazada; API `?lang=ru` yoki `Accept-Language` bo'yicha qaytaradi, tarjima bo'lmasa o'zbekcha. Yangi til CRM → Tariflar va tillar bo'limida qo'shiladi. Tugma va menyu matnlari `frontend/src/localization/` va `Silkaway/src/localization/` da. CRM interfeysi o'zbekcha.

## WebSocket hodisalari

- `order:created`: xodimlarga, sotuvchiga faqat o'z mahsulotlari qatorlari.
- `order:statusUpdated`: buyurtma egasi, xodimlar, tegishli sotuvchi va shu raqamni kuzatayotganlarga.
- `product:stockUpdated`: hammaga.
- `seller:updated`: ariza holati o'zgargan foydalanuvchiga.
- `seller:applied` va `stock:low`: xodimlarga (CRM'dagi qo'ng'iroqcha).

## Tekshirish

- `npm run lint` (`frontend`, `crm`, `Silkaway`), `npm run build` (`frontend`, `crm`).
- `npm test` (`backend`) `silkway_test` bazasini **har safar tozalaydi**. Uni bir marta yarating:

```bash
docker compose exec db createdb -U silkway silkway_test
```
