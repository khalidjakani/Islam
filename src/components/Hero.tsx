import { useMemo } from "react";
import {
  HIJRI_MAX,
  HIJRI_MONTHS,
  WEEKDAYS,
  addDays,
  dateFromG,
  diffDays,
  formatG,
  formatH,
  gToH,
  getTodayG,
  hToG,
  hijriMonthLength,
  nextWhiteDays,
  todayMidnight,
} from "../lib/hijri";
import Converter from "./Converter";

const STARS = [
  { top: "8%", left: "6%", s: 3, d: 0 },
  { top: "16%", left: "22%", s: 2, d: 1.2 },
  { top: "30%", left: "10%", s: 2, d: 2.4 },
  { top: "12%", left: "48%", s: 3, d: 0.7 },
  { top: "24%", left: "38%", s: 2, d: 3.1 },
  { top: "6%", left: "70%", s: 2, d: 1.8 },
  { top: "42%", left: "82%", s: 3, d: 0.4 },
  { top: "58%", left: "90%", s: 2, d: 2.7 },
  { top: "70%", left: "6%", s: 2, d: 1.5 },
  { top: "80%", left: "30%", s: 3, d: 3.4 },
  { top: "64%", left: "52%", s: 2, d: 0.9 },
  { top: "88%", left: "74%", s: 2, d: 2.1 },
];

export default function Hero() {
  const todayG = getTodayG();
  const todayH = gToH(todayG);
  const weekday = WEEKDAYS[new Date().getDay()];

  const tomorrowH = useMemo(
    () => gToH((() => { const d = addDays(todayMidnight(), 1); return { gy: d.getFullYear(), gm: d.getMonth() + 1, gd: d.getDate() }; })()),
    []
  );
  const tomorrowWeekday = WEEKDAYS[addDays(todayMidnight(), 1).getDay()];

  const monthLen = hijriMonthLength(todayH.hy, todayH.hm);
  const yearLen = useMemo(() => {
    if (todayH.hy >= HIJRI_MAX) return null;
    const a = dateFromG(hToG({ hy: todayH.hy, hm: 1, hd: 1 }));
    const b = dateFromG(hToG({ hy: todayH.hy + 1, hm: 1, hd: 1 }));
    return diffDays(a, b);
  }, [todayH.hy]);

  const white = nextWhiteDays(todayG);
  const isCrescentNight = todayH.hd >= 29;

  return (
    <section id="converter" className="relative scroll-mt-24 overflow-hidden">
      {/* نجوم متلألئة */}
      {STARS.map((st, i) => (
        <span
          key={i}
          className="animate-twinkle pointer-events-none absolute hidden rounded-full bg-gold-400 sm:block"
          style={{
            top: st.top,
            left: st.left,
            width: st.s,
            height: st.s,
            animationDelay: `${st.d}s`,
          }}
        />
      ))}

      {/* هلال ضخم في الخلفية */}
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -left-24 top-10 hidden h-72 w-72 text-gold-500/15 sm:block lg:h-96 lg:w-96 lg:-left-10 lg:top-4"
      >
        <path d="M128 16a86 86 0 1 0 0 168 68 68 0 1 1 0-168z" fill="currentColor" />
      </svg>

      {/* نجمة ثمانية دوّارة ببطء */}
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="animate-spin-slow pointer-events-none absolute -right-20 -bottom-24 hidden h-80 w-80 text-gold-500/10 md:block"
      >
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="25" y="25" width="50" height="50" />
          <rect x="25" y="25" width="50" height="50" transform="rotate(45 50 50)" />
          <circle cx="50" cy="50" r="14" />
        </g>
      </svg>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-16">
        {/* تاريخ اليوم */}
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold text-gold-600">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
              <path d="M12 2l2.4 7.6H22l-6.2 4.5 2.4 7.6-6.2-4.7-6.2 4.7 2.4-7.6L2 9.6h7.6z" />
            </svg>
            التاريخ الهجري اليوم · تقويم أم القرى
          </p>

          <h1 className="font-display text-3xl leading-[1.4] text-ivory-50 sm:text-4xl sm:leading-[1.45] lg:text-5xl">
            اليوم <span className="text-gold-500">{todayH.hd}</span> {HIJRI_MONTHS[todayH.hm - 1]}
            <span className="block text-xl text-sage-400 sm:text-2xl lg:text-3xl">
              سنة <span className="tabular text-gold-600">{todayH.hy}</span> للهجرة
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-sage-400">
            الموافق ليوم {weekday}{" "}
            <span className="font-semibold text-ivory-50">{formatG(todayG)}</span> — حوّل أي تاريخ
            بين التقويمين فورًا، وتابع المناسبات الإسلامية، واقرأ القرآن الكريم، وحدّد اتجاه
            القبلة، وسبّح بالمسبحة الإلكترونية.
          </p>

          {/* تنبيه غروب الشمس */}
          <div className="mt-6 rounded-md border border-gold-500/20 bg-night-800/90 p-4 shadow-sm">
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-ivory-100">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-500" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M17 18a5 5 0 0 0-10 0" strokeLinecap="round" />
                <path d="M12 2v4M4.2 10.2l2.1 2.1M2 18h2M20 18h2M17.7 12.3l2.1-2.1" strokeLinecap="round" />
                <path d="M2 22h20" strokeLinecap="round" />
              </svg>
              <span>
                يبدأ اليوم الهجري عند{" "}
                <span className="font-semibold text-gold-600">غروب الشمس</span> — مساء اليوم ندخل
                في يوم {tomorrowWeekday}: <span className="font-semibold text-ivory-50">{formatH(tomorrowH)}</span>.
              </span>
            </p>
            {isCrescentNight && (
              <p className="mt-3 border-t border-gold-500/15 pt-3 text-xs leading-relaxed text-clay-400">
                ⚠ ليلة تحري الهلال: التاريخ المعروض وفق الحساب الفلكي، وقد يختلف يومًا واحدًا حسب
                الرؤية في بلدك.
              </p>
            )}
          </div>

          {/* مؤشرات سريعة */}
          <div className="mt-6 flex flex-wrap gap-2.5 text-xs">
            <span className="rounded-md border border-gold-500/25 bg-night-800/90 px-3.5 py-2 text-sage-400 shadow-sm">
              شهر {HIJRI_MONTHS[todayH.hm - 1]}:{" "}
              <b className="tabular text-gold-600">{monthLen}</b> يومًا
            </span>
            {yearLen && (
              <span className="rounded-md border border-gold-500/25 bg-night-800/90 px-3.5 py-2 text-sage-400 shadow-sm">
                السنة الهجرية: <b className="tabular text-gold-600">{yearLen}</b> يومًا
              </span>
            )}
            <a
              href="#events"
              className="rounded-md border border-gold-500/40 bg-gold-500/12 px-3.5 py-2 font-semibold text-gold-600 transition-all hover:-translate-y-0.5 hover:bg-gold-500/20"
            >
              الأيام البيض {white.days === 0 ? "اليوم!" : white.days === 1 ? "غدًا" : `بعد ${white.days} ${white.days <= 10 ? "أيام" : "يومًا"}`} ←
            </a>
          </div>
        </div>

        {/* المحوّل */}
        <Converter />
      </div>
    </section>
  );
}
