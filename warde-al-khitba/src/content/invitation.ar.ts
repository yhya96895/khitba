import { assetUrl } from "../assetUrl"

/**
 * كل النصوص العربية والبيانات — عدّل هذا الملف دون لمس الكود.
 */
export const invitation = {
  opening: "بسم الله الرحمن الرحيم",
  verse:
    "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً",
  groomName: "يحيى",
  brideName: "شهد",
  /** عنوان التبويب ومشاركة الرابط */
  siteName: "يحيى وشهد",
  invitationLine: "بكلّ فرح وسرور يدعوكم",
  invitationClosing: "لحضور حفل خطوبتهما",
  /** خلفية صفحة التفاصيل — ضع الملف في public/assets/ */
  detailsBackground: assetUrl("assets/details-garden.jpg"),
  /** موسيقى الخلفية — ضع الملف في public/assets/audio/ */
  ceremonyAudio: assetUrl("assets/audio/1.mp3"),
  ceremonyAudioStartSec: 9,
  event: {
    hijriDate: "التاريخ الهجري — للتعديل",
    gregorianDate: "التاريخ الميلادي — للتعديل",
    time: "الساعة — للتعديل",
    venue: "اسم القاعة أو المكان",
    city: "المدينة",
    mapUrl: "https://maps.google.com",
    mapLabel: "الموقع على الخريطة",
  },
  ui: {
    mute: "كتم",
    unmute: "صوت",
    replay: "إعادة العرض",
  },
} as const