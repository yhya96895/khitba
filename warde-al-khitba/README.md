# يحيى وشهد (warde-al-khitba)

دعوة ويب بالعربية: فيديوهات المشهد، بسم الله، ثم نص الدعوة وتفاصيل الحفل.

## معاينة

```bash
cd ~/Projects/warde-al-khitba
npm install
npm run dev
```

افتح **http://localhost:5173/** (لا تستخدم Go Live).

## المحتوى

[`src/content/invitation.ar.ts`](src/content/invitation.ar.ts)

## الفيديوهات

[`public/assets/video/`](public/assets/video/) — `1.mp4`, `2.mp4`, `3.mp4`

## خلفية صفحة التفاصيل

خلفية الحديقة والنافورة: `public/assets/details-garden.jpg`  
المسار في [`invitation.ar.ts`](src/content/invitation.ar.ts) → `detailsBackground`

## الموسيقى (اختياري)

1. ضع `ceremony.mp3` في [`public/assets/audio/`](public/assets/audio/)  
2. المسار في `invitation.ar.ts` → `ceremonyAudio`  

تبدأ بعد انتهاء الفيديوهات؛ بدون ملف لا يظهر زر الكتم.

## البناء

```bash
npm run build
npm run preview
```