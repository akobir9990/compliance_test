# Compliance test

Qonunchilik bo'yicha test platformasi (Next.js, PostgreSQL).

## Birinchi marta sozlash

Node.js 20.9 yoki undan yangi versiya kerak.

```bash
cp .env.example .env.local
```

`.env.local` faylida to'ldiring:

- `ADMIN_PASSWORD`: admin panel paroli, kamida 10 belgi
- `SESSION_SECRET`: kamida 32 belgi, yaratish: `openssl rand -hex 32`
- `DATABASE_URL`: lokal ishda bo'sh qoldiring, ma'lumotlar `.data` papkasida saqlanadi

`.env.local` git'ga qo'shilmaydi.

## Serverni boshqarish

Barcha buyruqlar `run.sh` orqali, loyiha papkasida beriladi.

| Buyruq | Vazifasi |
|---|---|
| `./run.sh start` | Serverni fonda ishga tushiradi (`./run.sh run` ham shu). Paketlar yo'q bo'lsa, o'zi o'rnatadi |
| `./run.sh stop` | Serverni odatiy tartibda to'xtatadi |
| `./run.sh restart` | To'xtatib, qaytadan ishga tushiradi |
| `./run.sh kill` | Majburan to'xtatadi. Faqat `stop` yordam bermasa ishlating |
| `./run.sh status` | Server ishlayotganini ko'rsatadi |
| `./run.sh logs` | Loglarni jonli ko'rsatadi, chiqish: `Ctrl+C` |

Manzil: http://localhost:3000

Boshqa portda ishga tushirish:

```bash
PORT=3001 ./run.sh start
```

`restart` ham `PORT` berilmasa 3000-portda ishga tushadi.

`stop` va `kill` faqat shu loyihaning jarayonlariga tegadi, portni band qilgan boshqa dasturlarni to'xtatmaydi.

## Muammo bo'lsa

- **"port boshqa dastur bilan band"**: boshqa port bering yoki portni kim band qilganini ko'ring: `lsof -nP -iTCP:3000 -sTCP:LISTEN`
- **"Permission denied"**: `chmod +x run.sh`
- **Server ishga tushmadi**: `./run.sh logs`

## Sahifalar

- Testlar: http://localhost:3000
- Admin panel: http://localhost:3000/admin (paroli `.env.local` dagi `ADMIN_PASSWORD`)

Savollar admin paneldagi "Hujjatlar va savollar" bo'limida JSON fayl orqali yuklanadi.

Savol fayllari `test_data/` papkasida. Hammasini birdan yuklash uchun `test_data/00_barcha_hujjatlar.json` ni tanlang. Papkadagi faylni o'zgartirish saytga o'zi ta'sir qilmaydi, uni admin panelda qayta yuklash kerak.

Hujjat turi `id` bo'yicha aniqlanadi: `orq-` bilan boshlansa qonun, qolganlari qonunosti hujjati. Boshqacha kerak bo'lsa, hujjatga `"turi": "qonun"` yoki `"turi": "qonunosti"` qo'shing.

## Vercel va Supabase'ga joylash

1. Supabase'da loyiha oching va SQL Editor'da `supabase/schema.sql` ni ishga tushiring.
2. Supabase'da Connect > Transaction pooler manzilini nusxalang (6543-port).
3. Vercel'da GitHub repongizni ulang.
4. Vercel'da `ADMIN_PASSWORD`, `SESSION_SECRET` va `DATABASE_URL` o'zgaruvchilarini kiriting. Parol lokal paroldan boshqacha bo'lsin.
5. Deploy tugagach, `/admin` ga kirib `test_data/00_barcha_hujjatlar.json` ni yuklang.

`run.sh` faqat lokal ish uchun, Vercel'da kerak emas.
