import { useEffect, useMemo, useState } from "react";
import { ADHKAR } from "../lib/adhkar";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

const ICONS: Record<string, React.ReactNode> = {
  morning: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M17 18a5 5 0 0 0-10 0M12 3v3M5.6 7.6l1.8 1.8M2 18h2M20 18h2M18.4 7.6l-1.8 1.8M2 22h20" strokeLinecap="round" />
    </svg>
  ),
  evening: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M15.5 3a9.5 9.5 0 1 0 5.4 17.3A11 11 0 0 1 15.5 3z" />
      <path d="M19 8l.9 2.1L22 11l-2.1.9L19 14l-.9-2.1L16 11l2.1-.9z" />
    </svg>
  ),
  salah: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M12 3c2 2.5 5 4.5 5 8v9H7v-9c0-3.5 3-5.5 5-8z" strokeLinejoin="round" />
      <path d="M10 20v-4a2 2 0 0 1 4 0v4M3 20h18" strokeLinecap="round" />
    </svg>
  ),
  sleep: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14.5 4a8.5 8.5 0 1 0 5 15.4A10 10 0 0 1 14.5 4z" />
      <path d="M15 3h4l-4 5h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  wake: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <circle cx="12" cy="13" r="7" />
      <path d="M12 9.5V13l2.5 2M4 5L2 7M20 5l2 2M9 22h6" strokeLinecap="round" />
    </svg>
  ),
  duaa: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 7h6M9 11h4" strokeLinecap="round" />
    </svg>
  ),
};

const loadCounts = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem("adhkar-v1") || "{}");
  } catch {
    return {};
  }
};

export default function AdhkarSection() {
  const [catId, setCatId] = useState(ADHKAR[0].id);
  const [counts, setCounts] = useState<Record<string, number>>(loadCounts);

  const cat = useMemo(() => ADHKAR.find((c) => c.id === catId)!, [catId]);

  useEffect(() => {
    try {
      localStorage.setItem("adhkar-v1", JSON.stringify(counts));
    } catch {
      /* تجاهل */
    }
  }, [counts]);

  const key = (i: number) => `${catId}:${i}`;

  const tap = (i: number, target: number) => {
    const k = key(i);
    setCounts((c) => {
      const cur = c[k] ?? 0;
      if (cur >= target) return c;
      try {
        navigator.vibrate?.(cur + 1 >= target ? [30, 50, 30] : 8);
      } catch {
        /* غير مدعوم */
      }
      return { ...c, [k]: cur + 1 };
    });
  };

  const resetCat = () => {
    setCounts((c) => {
      const next = { ...c };
      cat.items.forEach((_, i) => delete next[key(i)]);
      return next;
    });
  };

  const doneCount = cat.items.filter((it, i) => (counts[key(i)] ?? 0) >= it.count).length;
  const catProgress = cat.items.reduce((s, it, i) => s + Math.min((counts[key(i)] ?? 0) / it.count, 1), 0) / cat.items.length;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <SectionHead
        id="adhkar"
        kicker="حصن المسلم"
        title="الأذكار اليومية الصحيحة"
        desc="اضغط على الذِّكر لعدّه حتى تمام العدد الوارد في السنة — يتقدّم الشريط تلقائيًا ويُحفظ إنجازك في متصفحك."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
        {/* التصنيفات */}
        <Reveal>
          <div className="panel rounded-lg p-3 lg:sticky lg:top-28">
            <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {ADHKAR.map((c) => {
                const cDone = c.items.filter((it, i) => (counts[`${c.id}:${i}`] ?? 0) >= it.count).length;
                const active = c.id === catId;
                return (
                  <button
                    key={c.id}
                    onClick={() => setCatId(c.id)}
                    className={`flex shrink-0 items-center gap-3 rounded-md border px-3.5 py-3 text-start transition-all duration-300 ${
                      active
                        ? "border-gold-500/65 bg-gold-500/15 shadow-[0_10px_24px_-14px_rgba(172,127,38,0.7)]"
                        : "border-gold-500/12 bg-night-800/90 hover:border-gold-500/40"
                    }`}
                  >
                    <span className={`h-5 w-5 shrink-0 ${active ? "text-gold-600" : "text-sage-400"}`}>{ICONS[c.id]}</span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-sm font-bold ${active ? "text-gold-700" : "text-ivory-50"}`}>{c.name}</span>
                      <span className="block truncate text-[10px] text-sage-400">{c.hint}</span>
                    </span>
                    <span className={`tabular shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      cDone === c.items.length
                        ? "border-gold-500 bg-gold-500 text-night-950"
                        : "border-gold-500/30 text-sage-400"
                    }`}>
                      {cDone}/{c.items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* الأذكار */}
        <Reveal delay={80}>
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl text-ivory-50">{cat.name}</h3>
                <p className="text-xs text-sage-400">{cat.hint}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-night-700 sm:block">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-gold-500 to-gold-300 transition-all duration-500"
                    style={{ width: `${catProgress * 100}%` }}
                  />
                </div>
                <span className="tabular text-xs font-bold text-gold-600">
                  {doneCount}/{cat.items.length}
                </span>
                <button
                  onClick={resetCat}
                  className="rounded-md border border-gold-500/30 px-3 py-1.5 text-[11px] font-semibold text-sage-400 transition-colors hover:border-clay-400/60 hover:text-clay-400"
                >
                  إعادة القسم
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {cat.items.map((item, i) => {
                const cur = Math.min(counts[key(i)] ?? 0, item.count);
                const done = cur >= item.count;
                const pct = (cur / item.count) * 100;
                return (
                  <button
                    key={`${catId}-${i}`}
                    onClick={() => tap(i, item.count)}
                    disabled={done}
                    className={`group block w-full rounded-md border p-4 text-start transition-all duration-300 sm:p-5 ${
                      done
                        ? "border-gold-500/55 bg-gold-500/10"
                        : "border-gold-500/15 bg-night-800/90 shadow-sm hover:-translate-y-0.5 hover:border-gold-500/50 hover:shadow-[0_14px_30px_-16px_rgba(172,127,38,0.5)] active:scale-[0.995]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <p className={`min-w-0 flex-1 text-[15px] leading-loose sm:text-base sm:leading-loose ${done ? "text-sage-400" : "text-ivory-50"}`}>
                        {item.text}
                      </p>
                      <span
                        className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border-2 transition-all ${
                          done
                            ? "border-gold-500 bg-gold-500 text-night-950 shadow-[0_0_16px_rgba(172,127,38,0.55)]"
                            : "border-gold-500/40 bg-night-900 text-gold-300 group-hover:border-gold-400"
                        }`}
                      >
                        {done ? (
                          <svg viewBox="0 0 24 24" className="animate-pop h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : (
                          <>
                            <span className="tabular text-sm font-bold leading-none">{cur}</span>
                            <span className="tabular text-[9px] leading-tight opacity-75">من {item.count}</span>
                          </>
                        )}
                      </span>
                    </div>

                    {item.virtue && (
                      <p className="mt-2.5 text-[11px] leading-relaxed text-gold-600/90">{item.virtue}</p>
                    )}

                    {!done && (
                      <div className="mt-3 h-1 overflow-hidden rounded-full bg-night-700">
                        <div
                          className="h-full rounded-full bg-gradient-to-l from-gold-500 to-gold-300 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
