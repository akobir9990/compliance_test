# Compliance test

Qonunchilik bo'yicha test sayti (Next.js). Baza ham, parol ham yo'q: hammasi shu repodagi fayllardan ishlaydi.

## Savollarni o'zgartirish

Savollar `test_data/` papkasida, har bir hujjat alohida faylda.

- **Tuzatish:** kerakli faylni o'zgartiring.
- **Yangi hujjat:** shu papkaga yangi fayl qo'shing, saytda o'zi paydo bo'ladi.
- **Olib tashlash:** faylni o'chiring.

`00_barcha_hujjatlar.json` o'qilmaydi, chunki u qolgan fayllarning yig'indisi. O'zgartirishni alohida fayllarda qiling.

Nomni `Hujjat nomi (sana, raqam)` ko'rinishida yozing: qavs ichi saytda alohida qatorda chiqadi. `id` si `orq-` bilan boshlangan hujjat qonun, qolganlari qonunosti hujjati hisoblanadi. Boshqacha kerak bo'lsa, `"turi": "qonun"` yoki `"turi": "qonunosti"` qo'shing.

## Sozlamalar

`sozlamalar.json` faylida:

- `rang_rejimi`: `auto`, `light`, `grey`, `green` yoki `dark`. Bu birinchi marta kirganlar uchun; foydalanuvchi sayt tepasidagi ikonka orqali boshqasini tanlasa, tanlovi uning brauzerida saqlanadi
- `savol_soni`: testda nechta savol tushishi. `"hammasi"` deb yozilsa, hujjatdagi barcha savollar chiqadi
- `daqiqa`: vaqt, masalan `30`. Vaqtsiz bo'lsa `null`
- `boshqa_hujjatlar`: ro'yxatda ko'rsatilmagan yangi hujjatlar uchun

## Saytni yangilash

GitHub'dagi `main` branch o'zgarsa, Vercel saytni o'zi yangilaydi. Faylda xato bo'lsa, deploy to'xtaydi, saytda oldingi versiya qoladi. Xato qaysi faylda ekani Vercel'dagi build logida yoziladi.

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
