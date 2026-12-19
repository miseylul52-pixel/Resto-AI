# Resto AI — loyiha tuzilishi

Bu hujjat ustozlar va hakamlar loyihani tez tushunishi uchun yozilgan: qaysi fayl nima qiladi, AI qayerda va qanday ishlaydi.

## Ikki versiya

| Papka | Nima | Qayerda ishlaydi |
|---|---|---|
| `mvp-claude/` | **Asosiy versiya.** Haqiqiy AI: AI ofitsiant, AI menejer, mijoz fikrlari, aksiyalar | Claude sahifasi (MVP havolasi README'da) |
| `web/` | **Gemini versiyasi.** Xuddi shu sayt, AI so‘rovlari `web/api/ai.js` server funksiyasi orqali Google Gemini’ga boradi. Har kim uchun ishlaydi | Vercel |
| `public/`, `app/`, `worker/` | Birinchi versiya (Next.js + Cloudflare D1). Tavsiya qoidalarga asoslangan | chatgpt.site |

## `mvp-claude/` fayllari

| Fayl | Vazifasi |
|---|---|
| `index.html` | Sahifa: bosh ekran, AI ofitsiant qatori, aksiyalar, "Mijozga nima noqulay" bo'limi, restoranlar ro'yxati. Restoranlar va menyu ma'lumotlari (`places`) shu yerda |
| `ai.js` | **AI ofitsiant.** Mijozning erkin matnini Claude AI'ga menyu va aksiyalar bilan birga yuboradi, qat'iy JSON javob oladi (restoran, savat, mehmonlar soni, matn), uni tekshiradi va ko'rsatadi. Suhbatni davom ettirish ("arzonroq", "salatsiz") shu yerda |
| `owner.js` | **AI menejer (restoran egasi uchun).** Buyurtmalar va mijoz fikrlaridan statistika yig'adi va AI'dan vazifaga qarab xulosa so'raydi: mijoz shikoyatlari, savdo tahlili, ertangi talab, menyu va narx, aksiya posti, sharhga javob, erkin savol |
| `feedback.js` | **Mijoz fikrlari.** Baho (1–5), shikoyat turlari va izohni saqlaydi; har bir restoran bo'yicha shikoyatlar statistikasini hisoblaydi |
| `promos.js` | **Aksiyalar va yangi taomlar.** Egasi e'lon qiladi (matnni AI yozib berishi mumkin), mijozlar bosh sahifada ko'radi, AI ofitsiant tavsiyada eslatadi |
| `tad.js` | **Ikki ko‘rinish.** Mijoz sahifasi (restoranlar, AI ofitsiant, aksiyalar) va Tadbirkor kabineti (`#tadbirkor`: buyurtmalar, tushum, o‘rtacha baho, shikoyatlar diagrammasi, AI menejer) |
| `tts.js` | **Ofitsiant ovozi.** 3D zalda ofitsiant kelganda salom beradi va taom tavsiya qiladi. Gemini versiyasida ovoz `web/api/tts.js` (Gemini TTS) orqali yaratiladi, ishlamasa telefonning o‘z ovozi ishlatiladi |
| `report.js` | **Kechki AI hisobot.** AI bugungi savdo, shikoyatlar va baholardan kunlik xulosa va ertangi maslahat yozadi. Hisobot kabinetda saqlanadi (tarix bilan) va Gemini versiyasida `web/api/report.js` orqali Telegramga yuboriladi; 21:00 da avtomatik yuborish mumkin |
| `orders.js` | Bron va yetkazib berish buyurtmalari; Mijoz, Tadbirkor, Oshxona, Admin panellari va buyurtma holatlari |
| `gallery.js`, `hall.js`, `three.js` | Restoran suratlari, 3D virtual zal (Three.js) va stol tanlash |
| `dining.css` | Dizayn uslublari |
| `*.jpg`, `*.webp` | Restoran zallari, taomlar va 3D zal teksturalari |

## AI qanday ishlaydi

```
Mijoz matni ──► ai.js ──► Claude AI (menyu + aksiyalar + qoidalar) ──► JSON
                                                                     │
                     sayt narxni o'zi hisoblaydi ◄── tekshiruv ◄─────┘

Mijoz norozi ──► AI ofitsiant ──► shikoyat (tur, jiddiylik, xulosa) ──► Kabinet + Telegram

Mijoz fikrlari + buyurtmalar ──► owner.js (statistika) ──► Claude AI ──► egaga tuzatish rejasi
```

Ishonchlilik uchun qilingan qarorlar:

- **Narxni AI emas, sayt hisoblaydi.** AI faqat taom va porsiya sonini tanlaydi; jami summa menyudan hisoblanadi, shuning uchun narx xato chiqmaydi.
- **AI javobi tekshiriladi.** Restoran raqami, savat va mehmonlar soni ruxsat etilgan oraliqda bo'lmasa, javob qabul qilinmaydi.
- **Zaxira rejim.** AI ishlamasa (ruxsat yo'q, tarmoq xatosi, 30 soniyadan ortiq kutish), qoidaga asoslangan `recommend()` ishlaydi — sayt hech qachon to'xtab qolmaydi.
- **Xavfsizlik.** AI va foydalanuvchi matnlari sahifaga faqat xavfsiz (escape qilingan) ko'rinishda qo'yiladi; API kalit kodda saqlanmaydi.
- **Namunaviy ma'lumot ochiq belgilanadi.** Haqiqiy fikr yoki buyurtma 5 tadan kam bo'lsa, AI menejer namunaviy ma'lumot bilan ishlaydi va buni ekranda yozib qo'yadi.

## Gemini versiyasi (`web/`)

`web/api/ai.js` — Vercel server funksiyasi. Brauzer `/api/ai` ga so‘rov yuboradi, funksiya uni `GEMINI_API_KEY` kaliti bilan Gemini’ga uzatadi va javobni qaytaradi. Kalit kodda ham, brauzerda ham yo‘q. Bir IP’dan daqiqasiga 15 tadan ortiq so‘rov qabul qilinmaydi. Model nomi eskirsa, funksiya keyingi modelni sinaydi (`GEMINI_MODEL` orqali o‘zgartirish mumkin).

`web/api/notify.js` — AI aniqlagan shikoyatni restoran egasiga Telegram orqali yuboradi (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`). Xabar oddiy matn sifatida yuboriladi, mijoz yozgan belgilar uni buzolmaydi.

Bu versiyada fikrlar, aksiyalar va buyurtmalar foydalanuvchi qurilmasida saqlanadi (umumiy baza keyingi bosqich).

## Ma'lumotlar

Claude bazasida uchta to'plam: `tickets` (buyurtmalar), `feedback` (mijoz fikrlari), `promos` (aksiyalar). Baza mavjud bo'lmasa, ma'lumot foydalanuvchi qurilmasida (localStorage) saqlanadi.

## Kod uslubi

Kod [Prettier](https://prettier.io) bilan formatlangan (`.prettierrc`). Tekshirish: `npx prettier --check mvp-claude`.
