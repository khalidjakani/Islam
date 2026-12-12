import { useEffect, useMemo, useRef, useState } from "react";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

interface Phrase {
  label: string;
  target: number;
}

const PHRASES: Phrase[] = [
  { label: "سبحان الله", target: 33 },
  { label: "الحمد لله", target: 33 },
  { label: "الله أكبر", target: 33 },
  { label: "لا إله إلا الله", target: 100 },
  { label: "سبحان الله وبحمده", target: 100 },
  { label: "أستغفر الله وأتوب إليه", target: 100 },
  { label: "لا حول ولا قوة إلا بالله", target: 100 },
  { label: "اللهم صلِّ وسلم على نبينا محمد", target: 100 },
];

const SALAH_STEPS = ["سبحان الله", "الحمد لله", "الله أكبر"];

const vibrate = (pattern: number | number[]) => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* غير مدعوم */
  }
};

const load = () => {
  try {
    return JSON.parse(localStorage.getItem("tasbih-v1") || "{}") as {
      total?: number;
      count?: number;
      phrase?: number;
    };
  } catch {
    return {};
  }
};

export default function TasbihSection() {
  const saved = useMemo(load, []);
  const [mode, setMode] = useState<"free" | "salah">("free");
  const [phraseIdx, setPhraseIdx] = useState(saved.phrase ?? 0);
  const [target, setTarget] = useState(PHRASES[saved.phrase ?? 0].target);
  const [count, setCount] = useState(saved.count ?? 0);
  const [total, setTotal] = useState(saved.total ?? 0);
  const [salahStep, setSalahStep] = useState(0);
  const [salahDone, setSalahDone] = useState(false);
  const [ripple, setRipple] = useState(0);
  const [bump, setBump] = useState(0);
  const btnRef = useRef<HTMLButtonElement>(null);

  const activeTarget = mode === "salah" ? 33 : target;
  const activePhrase = mode === "salah" ? SALAH_STEPS[salahStep] : PHRASES[phraseIdx].label;
  const progress = Math.min(count / activeTarget, 1);

  useEffect(() => {
    try {
      localStorage.setItem("tasbih-v1", JSON.stringify({ total, count: mode === "free" ? count : 0, phrase: phraseIdx }));
    } catch {
      /* تجاهل */
    }
  }, [total, count, phraseIdx, mode]);

  const tap = () => {
    if (mode === "salah") {
      if (salahDone) return;
      const next = count + 1;
      setCount(next);
      setTotal((t) => t + 1);
      setBump((b) => b + 1);
      setRipple((r) => r + 1);
      if (next >= 33) {
        if (salahStep < 2) {
          setSalahStep((s) => s + 1);
          setCount(0);
          vibrate([25, 40, 25]);
        } else {
          setSalahDone(true);
          vibrate([60, 80, 60, 80, 60]);
        }
      } else vibrate(8);
      return;
    }

    if (count >= target) {
      setRipple((r) => r + 1);
      return;
    }
    const next = count + 1;
    setCount(next);
    setTotal((t) => t + 1);
    setBump((b) => b + 1);
    setRipple((r) => r + 1);
    if (next >= target) vibrate([45, 60, 45]);
    else vibrate(8);
  };

  const resetCount = () => {
    setCount(0);
    if (mode === "salah") {
      setSalahStep(0);
      setSalahDone(false);
    }
  };

  const R = 92;
  const C = 2 * Math.PI * R;
  const done = count >= activeTarget;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <SectionHead
        id="tasbih"
        kicker="المسبحة الإلكترونية"
        title="عدّاد التسبيح والذكر"
        desc="اضغط على الدائرة للتسبيح — اهتزاز خفيف مع كل نقرة، وحفظ تلقائي لعدّادكم، ووضع خاص لتسبيح ما بعد الصلاة."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.15fr]">
        {/* الأذكار والوضع */}
        <Reveal>
          <div className="panel rounded-lg p-4 sm:p-5">
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-md bg-night-900 p-1 shadow-inner">
              {(
                [
                  { key: "free", label: "ذِكر حر" },
                  { key: "salah", label: "تسبيح بعد الصلاة" },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  onClick={() => {
                    setMode(t.key);
                    setCount(0);
                    setSalahStep(0);
                    setSalahDone(false);
                  }}
                  className={`rounded px-3 py-2 text-sm font-semibold transition-all ${
                    mode === t.key ? "bg-gold-500 text-night-950" : "text-sage-300 hover:bg-gold-500/15 hover:text-gold-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {mode === "free" ? (
              <>
                <h3 className="mb-3 text-sm font-bold text-sage-400">اختر الذِّكر</h3>
                <div className="grid grid-cols-2 gap-2">
                  {PHRASES.map((p, i) => (
                    <button
                      key={p.label}
                      onClick={() => {
                        setPhraseIdx(i);
                        setTarget(p.target);
                        setCount(0);
                      }}
                      className={`rounded-md border px-3 py-2.5 text-xs font-semibold leading-snug transition-all ${
                        phraseIdx === i
                          ? "border-gold-500/70 bg-gold-500/15 text-gold-700 shadow-sm"
                          : "border-gold-500/15 bg-night-800/90 text-sage-400 hover:border-gold-500/45 hover:text-gold-600"
                      }`}
                    >
                      {p.label}
                      <span className="tabular mt-0.5 block text-[10px] font-normal opacity-70">× {p.target}</span>
                    </button>
                  ))}
                </div>

                <h3 className="mb-2 mt-4 text-sm font-bold text-sage-400">الهدف</h3>
                <div className="flex gap-2">
                  {[33, 99, 100, PHRASES[phraseIdx].target].filter((v, i, a) => a.indexOf(v) === i).map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setTarget(t);
                        setCount(0);
                      }}
                      className={`tabular flex-1 rounded-md border px-2 py-2 text-xs font-bold transition-all ${
                        target === t
                          ? "border-gold-500/70 bg-gold-500/15 text-gold-700 shadow-sm"
                          : "border-gold-500/15 bg-night-800/90 text-sage-400 hover:border-gold-500/45"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <h3 className="mb-3 text-sm font-bold text-sage-400">ترتيب التسبيح (33 × 3)</h3>
                {SALAH_STEPS.map((s, i) => (
                  <div
                    key={s}
                    className={`flex items-center justify-between rounded-md border px-4 py-3 transition-all ${
                      i < salahStep || salahDone
                        ? "border-gold-500/55 bg-gold-500/12"
                        : i === salahStep && !salahDone
                          ? "border-gold-500 bg-gold-500/20 shadow-[0_0_18px_-6px_rgba(172,127,38,0.6)]"
                          : "border-gold-500/15 bg-night-800/90 opacity-70"
                    }`}
                  >
                    <span className={`text-sm font-bold ${i <= salahStep || salahDone ? "text-gold-700" : "text-sage-400"}`}>
                      {i + 1}. {s}
                    </span>
                    <span className="flex items-center gap-2 text-xs text-sage-400">
                      {i < salahStep || salahDone ? (
                        <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-500" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : i === salahStep ? (
                        <span className="tabular font-bold text-gold-600">{count}/33</span>
                      ) : (
                        "0/33"
                      )}
                    </span>
                  </div>
                ))}
                <p className="rounded-md bg-night-900 p-3.5 text-[11px] leading-relaxed text-sage-300">
                  عند إتمام الثالثة والثلاثين من «الله أكبر» قل تمام المائة: «لا إله إلا الله وحده لا
                  شريك له، له الملك وله الحمد وهو على كل شيء قدير» — غُفرت خطاياه وإن كانت مثل زبد
                  البحر.
                </p>
              </div>
            )}
          </div>
        </Reveal>

        {/* العداد الدائري */}
        <Reveal delay={100}>
          <div className="panel relative overflow-hidden rounded-lg p-5 text-center sm:p-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-400/70 to-transparent" />

            {mode === "salah" && salahDone ? (
              <div className="flex flex-col items-center gap-5 py-10">
                <svg viewBox="0 0 24 24" className="animate-pop h-16 w-16 text-gold-500" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" opacity="0.3" />
                  <path d="M7 13l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <h3 className="font-display text-3xl text-gold-600">تقبّل الله طاعتكم</h3>
                <p className="max-w-xs text-sm leading-relaxed text-sage-400">
                  أتممتَ تسبيح ما بعد الصلاة (99) — أتمّها بـ«لا إله إلا الله وحده لا شريك له، له
                  الملك وله الحمد وهو على كل شيء قدير».
                </p>
                <button
                  onClick={resetCount}
                  className="rounded-md bg-gold-500 px-6 py-2.5 text-sm font-bold text-night-950 shadow transition-all hover:-translate-y-0.5 hover:bg-gold-400"
                >
                  جولة جديدة
                </button>
              </div>
            ) : (
              <>
                <p className="mb-1 font-display text-2xl text-gold-600 sm:text-3xl">{activePhrase}</p>
                <p className="mb-6 text-xs text-sage-400">
                  الهدف: <span className="tabular font-semibold text-gold-600">{activeTarget}</span>
                  {mode === "salah" && (
                    <> · المرحلة <span className="tabular font-semibold text-gold-600">{salahStep + 1}</span> من 3</>
                  )}
                </p>

                <div className="relative mx-auto h-60 w-60 sm:h-72 sm:w-72">
                  {/* حلقة التقدم */}
                  <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full -rotate-90">
                    <circle cx="110" cy="110" r={R} fill="none" stroke="rgba(172,127,38,0.2)" strokeWidth="10" />
                    <circle
                      cx="110"
                      cy="110"
                      r={R}
                      fill="none"
                      stroke={done ? "#8f6a1f" : "#ac7f26"}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={C}
                      strokeDashoffset={C * (1 - progress)}
                      style={{ transition: "stroke-dashoffset .25s ease, stroke .3s" }}
                    />
                  </svg>

                  {/* الزر */}
                  <button
                    ref={btnRef}
                    onClick={tap}
                    aria-label="سبِّح"
                    className={`absolute inset-[18px] select-none rounded-full border transition-all duration-150 active:scale-95 ${
                      done
                        ? "border-gold-500 bg-gradient-to-b from-gold-500/35 to-night-800 shadow-[0_0_36px_-6px_rgba(172,127,38,0.7)]"
                        : "border-gold-500/40 bg-gradient-to-b from-night-800 to-night-700 shadow-[0_14px_30px_-14px_rgba(13,42,32,0.4)] hover:border-gold-500/70 hover:shadow-[0_0_26px_-8px_rgba(172,127,38,0.55)]"
                    }`}
                  >
                    {ripple > 0 && (
                      <span key={ripple} className="animate-ripple pointer-events-none absolute inset-0 rounded-full border-2 border-gold-500/60" />
                    )}
                    <span key={`b${bump}`} className="animate-pop tabular block font-display text-6xl text-ivory-50 sm:text-7xl">
                      {count}
                    </span>
                    <span className="mt-1 block text-[11px] font-medium tracking-wide text-sage-400">
                      {done ? "اكتمل الذِّكر — تقبّل الله" : "اضغط للتسبيح"}
                    </span>
                  </button>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    onClick={resetCount}
                    className="flex items-center gap-1.5 rounded-md border border-gold-500/30 px-4 py-2 text-xs font-semibold text-sage-400 transition-colors hover:border-clay-400/60 hover:text-clay-400"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M3 12a9 9 0 1 0 3-6.7" strokeLinecap="round" />
                      <path d="M3 4v5h5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    تصفير العدّاد
                  </button>
                  <button
                    onClick={() => {
                      setTotal(0);
                      setCount(0);
                    }}
                    className="rounded-md border border-gold-500/30 px-4 py-2 text-xs font-semibold text-sage-400 transition-colors hover:border-gold-500/60 hover:text-gold-600"
                  >
                    تصفير المجموع الكلي
                  </button>
                </div>

                <p className="mt-5 border-t border-gold-500/15 pt-4 text-xs text-sage-400">
                  المجموع الكلي: <b className="tabular text-gold-600">{total.toLocaleString("ar-EG")}</b> تسبيحة
                  <span className="mx-2 text-sage-500">·</span>
                  <span className="text-sage-500">يُحفظ تلقائيًا في متصفحك</span>
                </p>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
