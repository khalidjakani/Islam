import { useMemo } from "react";
import {
  HIJRI_MONTHS,
  WEEKDAYS,
  countdownLabel,
  dateFromG,
  formatG,
  formatGShort,
  getTodayG,
  nextWhiteDays,
  upcomingOccasions,
} from "../lib/hijri";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

export default function EventsSection() {
  const todayG = getTodayG();
  const events = useMemo(() => upcomingOccasions(todayG, 8), []);
  const white = useMemo(() => nextWhiteDays(todayG), []);
  const next = events[0];

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <SectionHead
        id="events"
        kicker="المناسبات الإسلامية"
        title="أقرب المناسبات مع العدّاد التنازلي"
        desc="مواعيد المناسبات الإسلامية القادمة محسوبة تلقائيًا بتقويم أم القرى — قد تختلف يومًا واحدًا حسب رؤية الهلال في بلدك."
      />

      {next && (
        <Reveal>
          <div className="relative mb-6 overflow-hidden rounded-lg border border-gold-500/40 bg-gradient-to-l from-night-800 via-night-700/70 to-night-800 p-5 shadow-[0_20px_44px_-26px_rgba(13,42,32,0.4)] sm:p-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-400/80 to-transparent" />
            <svg viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute -start-10 -bottom-16 h-48 w-48 text-gold-500/12">
              <path d="M128 16a86 86 0 1 0 0 168 68 68 0 1 1 0-168z" fill="currentColor" />
            </svg>
            <div className="relative flex flex-wrap items-center gap-5 sm:gap-8">
              <div className="flex flex-col items-center rounded-md border border-gold-400/50 bg-night-900 px-5 py-3 shadow-[0_0_28px_-8px_rgba(172,127,38,0.6)]">
                <span className="tabular font-display text-4xl leading-none text-gold-300">
                  {next.days}
                </span>
                <span className="mt-1 text-[11px] font-medium text-sage-300">
                  {next.days === 0 ? "اليوم!" : next.days === 1 ? "يوم واحد" : "يومًا متبقيًا"}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gold-500">أقرب مناسبة إسلامية</p>
                <h3 className="mt-1 font-display text-2xl text-ivory-50 sm:text-3xl">
                  {next.occasion.name}
                </h3>
                <p className="mt-1.5 text-sm text-sage-400">
                  {WEEKDAYS[dateFromG(next.greg).getDay()]} {formatG(next.greg)} ·{" "}
                  <span className="font-semibold text-gold-600">
                    {next.hijri.hd} {HIJRI_MONTHS[next.hijri.hm - 1]} {next.hijri.hy} هـ
                  </span>
                </p>
              </div>
              <a
                href="#calendar"
                className="hidden rounded-md border border-gold-500/40 bg-gold-500/12 px-4 py-2 text-sm font-bold text-gold-600 transition-all hover:-translate-y-0.5 hover:bg-gold-500/22 sm:block"
              >
                اعرضه في التقويم
              </a>
            </div>
          </div>
        </Reveal>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* قائمة المناسبات */}
        <Reveal delay={80}>
          <div className="panel rounded-lg p-4 sm:p-5">
            <h3 className="mb-4 flex items-center gap-2 font-display text-xl text-ivory-50">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold-500" fill="currentColor" aria-hidden="true">
                <path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z" />
              </svg>
              المناسبات القادمة
            </h3>
            <ul className="divide-y divide-gold-500/10">
              {events.map((e, i) => (
                <li
                  key={`${e.occasion.name}-${e.hijri.hy}`}
                  className="group flex items-center gap-3.5 py-3.5 transition-colors first:pt-1 last:pb-1 hover:bg-gold-500/6 sm:gap-4 sm:px-2"
                  style={{ transitionDelay: `${i * 30}ms` }}
                >
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-md border border-gold-500/30 bg-night-700/60">
                    <span className="tabular text-base font-bold leading-none text-gold-600">{e.hijri.hd}</span>
                    <span className="mt-0.5 text-[9px] leading-none text-sage-400">
                      {HIJRI_MONTHS[e.hijri.hm - 1]}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ivory-50 group-hover:text-gold-600">
                      {e.occasion.name}
                    </p>
                    <p className="truncate text-xs text-sage-400">
                      {e.occasion.desc} · {formatG(e.greg)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                      e.days <= 3
                        ? "bg-gold-500 text-night-950"
                        : "border border-gold-500/35 bg-gold-500/12 text-gold-600"
                    }`}
                  >
                    {countdownLabel(e.days)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* الأيام البيض */}
        <Reveal delay={160}>
          <div className="panel rounded-lg p-4 sm:p-5">
            <h3 className="mb-1 flex items-center gap-2 font-display text-xl text-ivory-50">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold-500" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="12" r="9" opacity="0.35" />
                <circle cx="12" cy="12" r="6.5" />
              </svg>
              الأيام البيض القادمة
            </h3>
            <p className="mb-4 text-xs leading-relaxed text-sage-400">
              13 و14 و15 من كل شهر هجري — ليالي اكتمال القمر، ويُسنّ صيامها. تبدأ{" "}
              <b className="text-gold-600">{countdownLabel(white.days)}</b> بمشيئة الله.
            </p>
            <div className="space-y-2.5">
              {white.hijri.map((h, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-md border border-gold-500/25 bg-night-800/90 px-4 py-3 shadow-sm transition-all duration-300 hover:translate-x-[-4px] hover:border-gold-500/55"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-500/45 bg-gold-500/15">
                      <span className="tabular text-sm font-bold text-gold-600">{h.hd}</span>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ivory-50">
                        {h.hd} {HIJRI_MONTHS[h.hm - 1]} {h.hy} هـ
                      </p>
                      <p className="text-[11px] text-sage-400">{WEEKDAYS[dateFromG(white.greg[i]).getDay()]}</p>
                    </div>
                  </div>
                  <span className="tabular rounded-md bg-night-900 px-2.5 py-1.5 text-xs font-semibold text-gold-300">
                    {formatGShort(white.greg[i])}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-md bg-night-900 p-3.5 text-[11px] leading-relaxed text-sage-300">
              قال النبي ﷺ: «صيام ثلاثة أيام من كل شهر صيام الدهر، وأيامُ البيض: صبيحةَ ثلاثَ
              عشرةَ وأربعَ عشرةَ وخمسَ عشرةَ» — رواه النسائي.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
