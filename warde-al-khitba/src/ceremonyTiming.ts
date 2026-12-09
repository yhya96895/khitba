/** توقيت النصوص فوق الفيديو (ملّ ثانية) */
export const CEREMONY_TIMING = {
  openingTogetherMs: 5000,
  openingFadeMs: 650,
  namesAfterInviteMs: 700,
  closingAfterNamesMs: 650,
} as const

/** مقاطع الفيديو الثلاثة */
export const VIDEO_CLIPS = {
  /** الفيديو الثاني يتوقف عند 4:30 */
  secondEndSec: 4.5,
  /** بداية مقطع الفيديو الثالث (ثوانٍ) — زِد قليلاً لقص مشهد غير مرغوب */
  thirdStartSec: 9.30,
  thirdEndSec: 10,
} as const