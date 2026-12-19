# 🍽️ Resto AI

AI Challenge 2026 uchun yaratilgan restoran platformasi. **AI restoran egasining muammosini hal qiladi:** mijozlarga nima noqulay bo'lganini aniqlaydi, uni tuzatish rejasini beradi va mijozlarni aksiyalar orqali qaytaradi.

## 🎯 Muammo
Restoran egasi mijozlarga nima yoqmayotganini (uzoq kutish, xizmat, narx, shovqin, joy) o'z vaqtida bilmaydi. Mijoz shunchaki boshqa qaytib kelmaydi.

## 💡 Yechim
1. **AI shikoyatni ushlaydi** — mijoz AI ofitsiantga norozilik bildirsa ("osh sovuq keldi, 40 daqiqa kutdik"), AI uni aniqlaydi, turini va jiddiyligini belgilaydi, egaga qisqa xulosa yozadi va **Telegram orqali restoran egasiga darhol yuboradi**. Shikoyat Tadbirkor kabinetidagi "Yangi shikoyatlar" bo'limiga ham tushadi.
1. **Mijoz fikri** — mijoz baho qo'yadi va nima noqulay bo'lganini belgilaydi.
2. **AI menejer** — barcha fikrlarni jamlab, har bir restoran uchun eng muhim muammolarni, yechimni (kim, nima, qachongacha) va natijani o'lchash usulini beradi.
3. **Boshqalarda nima zo‘r** — AI restoranni boshqa restoranlar bilan solishtiradi: reytingdagi o‘rni, kimda nima yaxshi ishlayapti (baho, kam shikoyat, aksiya, kombo) va sizga nimani o‘rganish kerak.
3. **Kechki AI hisobot** — har kuni kechqurun AI tadbirkorga kunlik xulosa yuboradi (Telegram va ilova ichida): bugungi savdo, mijozlar noroziligi, ertaga nima qilish kerak, ertangi tayyorlov.
3. **Aksiyalar va yangi taomlar** — egasi aksiya e'lon qiladi (matnni AI yozib beradi), mijozlar bosh sahifada ko'radi, AI ofitsiant tavsiyada eslatadi.
4. **AI ofitsiant** — mijozning erkin so'rovini tushunadi ("4 kishiga 300 ming, go'shtsiz, shirinlik ham bo'lsin") va savat tuzadi.
5. **AI menejer qo'shimcha** — savdo tahlili, ertangi talab prognozi (isrofni kamaytirish), menyu va narx maslahati, sharhga javob.

## 🚀 Boshqa imkoniyatlar
- 3D virtual zal va stol tanlash
- Onlayn bron va yetkazib berish
- Tadbirkor, Oshxona va Admin panellari

## 🌐 MVP
- Claude versiyasi (haqiqiy AI): https://claude.ai/artifact/KkXRU5LbY87uCiNXgVoUEm
- **Asosiy MVP (Gemini AI, hamma uchun ochiq):** https://resto-ai-web.vercel.app
- Birinchi versiya: https://resto-ai-qiziltepa.swoonyraspberry32.chatgpt.site

## 🛠 Texnologiyalar
HTML, CSS, JavaScript, Three.js (3D zal), Claude AI (AI ofitsiant va AI menejer), Claude baza (buyurtmalar, fikrlar, aksiyalar). Kod: `mvp-claude/` papkasi. Loyiha tuzilishi: [docs/ARXITEKTURA.md](docs/ARXITEKTURA.md).

## ☁️ Gemini versiyasini Vercel'ga joylash
1. vercel.com → GitHub bilan kirish → **Add New → Project** → `resto-ai` repozitoriyasini tanlash.
2. **Root Directory**: `web`. Framework: **Other**.
3. **Environment Variables**: `GEMINI_API_KEY` = Google AI Studio kaliti.
4. Telegram xabarlari uchun (ixtiyoriy): `TELEGRAM_BOT_TOKEN` (@BotFather tokeni) va `TELEGRAM_CHAT_ID` (xabar boradigan chat ID).
5. **Deploy**. Kalit faqat serverda (`web/api/ai.js`) saqlanadi, brauzerga chiqmaydi.

## 📍 Hudud
O'zbekiston, Toshkent

## 🏆 AI Challenge 2026
Qiziltepa tuman 2-son texnikumi
