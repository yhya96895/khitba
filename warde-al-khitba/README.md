# يحيى وشهد (warde-al-khitba)

دعوة خطوبة — **موقع HTML بسيط** (بدون React).

## تعديل المحتوى

[`site/config.js`](site/config.js) — النصوص، التواريخ، مسارات الفيديو والصوت.

## المحتوى (ملفات)

- فيديو: [`public/assets/video/`](public/assets/video/) — `1.mp4`, `2.mp4`, `3.mp4`
- صوت: [`public/assets/audio/1.mp3`](public/assets/audio/1.mp3)
- خلفية التفاصيل: `public/assets/details-garden.jpg`

## معاينة محلية

```bash
cd warde-al-khitba
npm run dev
```

افتح **http://localhost:5173/** فقط — لا تستخدم **Go Live** على `site/index.html` (مسارات الفيديو لن تعمل).

## البناء

```bash
npm run build
```

ينسخ `site/` + `public/` إلى `dist/` — هذا ما يُنشر على GitHub Pages.