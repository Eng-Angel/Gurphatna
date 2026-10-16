# غرفتنا — Gurphatna

هذا هو مجلد المشروع الوحيد الذي تحتاجه من الآن: تطبيق Next.js كامل، خطة المشروع، ومتابعة الخطوات المقبلة.

```bash
npm install
npm run gen:env     # ينشئ .env.local محليًا
npm run dev
```

ثم افتح `http://localhost:3000`. تحقق من النسخة الإنتاجية بـ`npm run build`.

ضع المحتوى الشخصي قبل النشر في المسارات التالية:

- `public/book/page-01.webp` إلى `page-20.webp` و`public/book/koka-and-loza-booklet.pdf`
- `public/photos/photo1.jpg` و`photo2.jpg` والفيديوهات المذكورة في `data/memories.ts`
- `public/music/our-song.mp3` وملفات المؤثرات داخل `public/sfx/`

لخريطة التنفيذ الكاملة وما تبقى بعد الـMVP، افتح `FUTURE_TASKS.md`. والخطة الأصلية الكاملة موجودة في `ghurfatna-plan.md`.

على Vercel: حط `GATE_PASSWORD_SHA256` و`SESSION_TOKEN` في Environment Variables.
لتغيير الباسوورد: امسح .env.local ثم `npm run gen:env -- <الأرقام>`.

## اللي اتعمل
- RTL + خطوط محلية (Aref Ruqaa / Amiri / Lemonada / Reem Kufi) في `public/fonts` عبر `@font-face`
- `middleware.ts` يحمي كل الصفحات ما عدا `/gate`
- `/api/gate`: SHA-256 + timingSafeEqual، أرقام عربي، ٥ محاولات/١٥ دقيقة/IP، كوكي httpOnly ١٨٠ يوم
- `/gate`: نجوم Canvas، تلميح، اهتزاز عند الغلط، النجوم تتجمع قلب عند النجاح
- `lib/store.ts` (Zustand): `soundOn` + `achievements` محفوظين
- noindex (meta + header + robots.txt)
