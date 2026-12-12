import {
  HIJRI_MONTHS,
  WEEKDAYS_SHORT,
  addDays,
  findOccasion,
  gToH,
  todayMidnight,
} from "../lib/hijri";
import Reveal from "./Reveal";

/** شريط الأيام العشرة القادمة بالتاريخين */
export default function NextDays() {
  const today = todayMidnight();

  const days = Array.from({ length: 10 }, (_, i) => {
    const d = addDays(today, i);
    const g = { gy: d.getFullYear(), gm: d.getMonth() + 1, gd: d.getDate() };
    const h = gToH(g);
    return { i, d, g, h, occasion: findOccasion(h) };
  });

  return (
    <section className="mx-auto max-w-6xl px-4 pb-14">
      <Reveal>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2.5 font-display text-xl text-ivory-50 sm:text-2xl">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold-500" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M3 10h18" strokeLinecap="round" />
            </svg>
            الأيام العشرة القادمة
          </h2>
          <a href="#calendar" className="text-xs font-semibold text-gold-500 transition-colors hover:text-gold-600">
            التقويم الكامل ←
          </a>
        </div>
      </Reveal>

      <div className="flex snap-x gap-2.5 overflow-x-auto pb-3 sm:gap-3">
        {days.map(({ i, d, g, h, occasion }, idx) => (
          <Reveal key={i} delay={idx * 50} className="shrink-0 snap-start">
            <div
              className={`group relative flex w-[88px] flex-col items-center rounded-md border px-3 py-3.5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 sm:w-[100px] ${
                i === 0
                  ? "border-gold-500/60 bg-gradient-to-b from-gold-500/20 to-night-800 shadow-[0_10px_28px_-12px_rgba(172,127,38,0.5)]"
                  : "border-gold-500/15 bg-night-800/90 hover:border-gold-500/45"
              }`}
            >
              <span className={`text-[11px] font-semibold ${i === 0 ? "text-gold-600" : "text-sage-400"}`}>
                {i === 0 ? "اليوم" : WEEKDAYS_SHORT[d.getDay()]}
              </span>
              <span className={`tabular mt-1 text-2xl font-bold leading-none transition-colors ${i === 0 ? "text-gold-600" : "text-ivory-50 group-hover:text-gold-600"}`}>
                {g.gd}
              </span>
              <span className="text-[10px] text-sage-500">{g.gm}/{g.gy}</span>
              <span className="mt-2 w-full border-t border-gold-500/15 pt-1.5 text-[11px] leading-tight text-sage-400">
                {h.hd === 1 ? (
                  <span className="font-semibold text-gold-600">1 {HIJRI_MONTHS[h.hm - 1]}</span>
                ) : (
                  <>
                    <b className="tabular">{h.hd}</b> {HIJRI_MONTHS[h.hm - 1]}
                  </>
                )}
              </span>
              {occasion && (
                <span
                  title={occasion.name}
                  className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[#f2f5ee] bg-gold-500"
                />
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
