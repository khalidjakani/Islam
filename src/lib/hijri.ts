import { toHijri, toGregorian } from "hijri-converter";

/** النطاق المدعوم من مكتبة أم القرى */
export const HIJRI_MIN = 1356;
export const HIJRI_MAX = 1500;
export const GREG_MIN = 1937;
export const GREG_MAX = 2077;

export const HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
];

export const GREG_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

/** مفهرسة حسب getDay(): الأحد = 0 */
export const WEEKDAYS = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

export const WEEKDAYS_SHORT = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];

export interface HijriDate {
  hy: number;
  hm: number;
  hd: number;
}
export interface GregDate {
  gy: number;
  gm: number;
  gd: number;
}

export function gToH(g: GregDate): HijriDate {
  const r = toHijri(g.gy, g.gm, g.gd);
  return { hy: r.hy, hm: r.hm, hd: r.hd };
}

export function hToG(h: HijriDate): GregDate {
  const r = toGregorian(h.hy, h.hm, h.hd);
  return { gy: r.gy, gm: r.gm, gd: r.gd };
}

export function todayMidnight(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getTodayG(): GregDate {
  const n = new Date();
  return { gy: n.getFullYear(), gm: n.getMonth() + 1, gd: n.getDate() };
}

export function dateFromG(g: GregDate): Date {
  return new Date(g.gy, g.gm - 1, g.gd);
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function diffDays(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

export function hijriMonthLength(hy: number, hm: number): number {
  const first = dateFromG(hToG({ hy, hm, hd: 1 }));
  let nm = hm + 1;
  let ny = hy;
  if (nm > 12) {
    nm = 1;
    ny += 1;
  }
  if (ny <= HIJRI_MAX) {
    return diffDays(first, dateFromG(hToG({ hy: ny, hm: nm, hd: 1 })));
  }
  // آخر نطاق مدعوم: نفحص اليوم الثلاثين مباشرة
  const d30 = dateFromG(hToG({ hy, hm, hd: 30 }));
  return diffDays(first, d30) === 29 ? 30 : 29;
}

export function formatH(h: HijriDate): string {
  return `${h.hd} ${HIJRI_MONTHS[h.hm - 1]} ${h.hy} هـ`;
}

export function formatG(g: GregDate): string {
  return `${g.gd} ${GREG_MONTHS[g.gm - 1]} ${g.gy} م`;
}

export function formatGShort(g: GregDate): string {
  return `${g.gd}/${g.gm}/${g.gy}`;
}

export function weekdayOfG(g: GregDate): string {
  return WEEKDAYS[dateFromG(g).getDay()];
}

export function relDaysLabel(n: number): string {
  if (n === 0) return "يصادف اليوم";
  const abs = Math.abs(n);
  const word =
    abs === 1 ? "يوم واحد" : abs === 2 ? "يومين" : abs <= 10 ? `${abs} أيام` : `${abs} يومًا`;
  return n > 0 ? `بعد ${word} من اليوم` : `قبل ${word} من اليوم`;
}

export function countdownLabel(n: number): string {
  if (n === 0) return "اليوم!";
  if (n === 1) return "غدًا";
  if (n === 2) return "بعد يومين";
  if (n <= 10) return `بعد ${n} أيام`;
  return `بعد ${n} يومًا`;
}

/* ------------------------------ المناسبات ------------------------------ */

export interface Occasion {
  hm: number;
  hd: number;
  name: string;
  desc: string;
}

export const OCCASIONS: Occasion[] = [
  { hm: 1, hd: 1, name: "رأس السنة الهجرية", desc: "بداية العام الهجري الجديد" },
  { hm: 1, hd: 10, name: "يوم عاشوراء", desc: "يُسَنّ صيامه مع يوم قبله أو بعده" },
  { hm: 3, hd: 12, name: "المولد النبوي الشريف", desc: "ذكرى مولد النبي محمد ﷺ" },
  { hm: 7, hd: 27, name: "الإسراء والمعراج", desc: "ذكرى رحلة الإسراء والمعراج" },
  { hm: 8, hd: 15, name: "النصف من شعبان", desc: "ليلة النصف من شعبان" },
  { hm: 9, hd: 1, name: "بداية شهر رمضان", desc: "أول أيام شهر الصيام المبارك" },
  { hm: 9, hd: 27, name: "ليلة القدر (المرجَّحة)", desc: "الليلة السابعة والعشرون من رمضان" },
  { hm: 10, hd: 1, name: "عيد الفطر المبارك", desc: "أول أيام عيد الفطر" },
  { hm: 12, hd: 9, name: "يوم عرفة", desc: "يوم الوقوف بعرفة لغير الحاج" },
  { hm: 12, hd: 10, name: "عيد الأضحى المبارك", desc: "أول أيام عيد الأضحى" },
];

export interface Occurrence {
  occasion: Occasion;
  hijri: HijriDate;
  greg: GregDate;
  days: number;
}

export function findOccasion(h: HijriDate): Occasion | undefined {
  return OCCASIONS.find((o) => o.hm === h.hm && o.hd === h.hd);
}

/** أقرب المناسبات الإسلامية القادمة مرتبة حسب الأقرب */
export function upcomingOccasions(refG: GregDate, count = 8): Occurrence[] {
  const ref = gToH(refG);
  const today = todayMidnight();
  const list: Occurrence[] = [];
  for (const occ of OCCASIONS) {
    for (const year of [ref.hy, ref.hy + 1]) {
      if (year > HIJRI_MAX) continue;
      const hijri: HijriDate = { hy: year, hm: occ.hm, hd: occ.hd };
      const greg = hToG(hijri);
      const days = diffDays(today, dateFromG(greg));
      if (days >= 0) {
        list.push({ occasion: occ, hijri, greg, days });
        break;
      }
    }
  }
  return list.sort((a, b) => a.days - b.days).slice(0, count);
}

/** الأيام البيض (13، 14، 15) القادمة */
export function nextWhiteDays(refG: GregDate) {
  const ref = gToH(refG);
  let hy = ref.hy;
  let hm = ref.hm;
  if (ref.hd > 15) {
    hm += 1;
    if (hm > 12) {
      hm = 1;
      hy += 1;
    }
  }
  const hijri = [13, 14, 15].map((d) => ({ hy, hm, hd: d }));
  const greg = hijri.map(hToG);
  const days = diffDays(todayMidnight(), dateFromG(greg[0]));
  return { hijri, greg, days };
}

/* ------------------------------ الأشهر الهجرية ------------------------------ */

export interface MonthInfo {
  name: string;
  meaning: string;
  sacred: boolean;
}

export const MONTH_INFO: MonthInfo[] = [
  {
    name: "محرم",
    meaning: "سمّي بذلك لتحريم القتال فيه، وهو أول أشهر السنة الهجرية.",
    sacred: true,
  },
  {
    name: "صفر",
    meaning: "من الصِّفر أي الخلو؛ لخلوّ ديارهم منهم حين يخرجون للحرب والأسفار.",
    sacred: false,
  },
  {
    name: "ربيع الأول",
    meaning: "سمّي بذلك لارتباع الناس والدواب فيه وقت تسميته في فصل الربيع.",
    sacred: false,
  },
  {
    name: "ربيع الآخر",
    meaning: "الربيع الثاني؛ يلي ربيع الأول ويتم فيه ارتباع الأرض.",
    sacred: false,
  },
  {
    name: "جمادى الأولى",
    meaning: "سمّي لجمود الماء فيه وقت تسميته في فصل الشتاء.",
    sacred: false,
  },
  {
    name: "جمادى الآخرة",
    meaning: "آخر أشهر الجماد؛ كان الماء يتجمد فيه لشدة البرد.",
    sacred: false,
  },
  {
    name: "رجب",
    meaning: "من الترجيب أي التعظيم؛ وهو من الأشهر الحرم التي يُحرَّم فيها القتال.",
    sacred: true,
  },
  {
    name: "شعبان",
    meaning: "لتشعّب الناس فيه طلبًا للماء، وقيل لتشعّبهم في الغارات.",
    sacred: false,
  },
  {
    name: "رمضان",
    meaning: "من الرمضاء أي شدة الحر؛ وهو شهر الصيام والقيام والقرآن.",
    sacred: false,
  },
  {
    name: "شوال",
    meaning: "من التشويل وهو نقصان ألبان الإبل؛ وفيه عيد الفطر المبارك.",
    sacred: false,
  },
  {
    name: "ذو القعدة",
    meaning: "لقعود الناس فيه عن القتال والسفر؛ وهو من الأشهر الحرم.",
    sacred: true,
  },
  {
    name: "ذو الحجة",
    meaning: "شهر الحج الأكبر؛ فيه يوم عرفة وعيد الأضحى، وهو من الأشهر الحرم.",
    sacred: true,
  },
];
