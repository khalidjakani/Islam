import { useMemo, useState } from "react";
import {
  GREG_MAX,
  GREG_MIN,
  GREG_MONTHS,
  HIJRI_MAX,
  HIJRI_MIN,
  HIJRI_MONTHS,
  addDays,
  dateFromG,
  findOccasion,
  formatG,
  formatH,
  gToH,
  getTodayG,
  hToG,
  todayMidnight,
} from "../lib/hijri";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

type Mode = "g" | "h";

const WEEK_HEADER = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

export default function CalendarSection() {
  const todayG0 = getTodayG();
  const todayH0 = gToH(todayG0);
  const [mode, setMode] = useState<Mode>("g");
  const [gy, setGy] = useState(todayG0.gy);
  const [gm, setGm] = useState(todayG0.gm);
  const [hy, setHy] = useState(todayH0.hy);
  const [hm, setHm] = useState(todayH0.hm);

  const todayStamp = todayMidnight().getTime();

  const cells = useMemo(() => {
    let anchor: Date;
    if (mode === "g") {
      const first = new Date(gy, gm - 1, 1);
      anchor = addDays(first, -((first.getDay() + 1) % 7));
    } else {
      const firstG = dateFromG(hToG({ hy, hm, hd: 1 }));
      anchor = addDays(firstG, -((firstG.getDay() + 1) % 7));
    }
    return Array.from({ length: 42 }, (_, i) => {
      const d = addDays(anchor, i);
      const g = { gy: d.getFullYear(), gm: d.getMonth() + 1, gd: d.getDate() };
      const h = gToH(g);
      const inMonth = mode === "g" ? g.gm === gm && g.gy === gy : h.hm === hm && h.hy === hy;
      return {
        g,
        h,
        stamp: d.getTime(),
        inMonth,
        isFriday: d.getDay() === 5,
        occasion: findOccasion(h),
      };
    });
  }, [mode, gy, gm, hy, hm]);

  const step = (dir: 1 | -1) => {
    if (mode === "g") {
      let m = gm + dir;
      let y = gy;
      if (m < 1) { m = 12; y -= 1; }
      if (m > 12) { m = 1; y += 1; }
      if (y < GREG_MIN || y > GREG_MAX) return;
      setGm(m);
      setGy(y);
    } else {
      let m = hm + dir;
      let y = hy;
      if (m < 1) { m = 12; y -= 1; }
      if (m > 12) { m = 1; y += 1; }
      if (y < HIJRI_MIN || y > HIJRI_MAX) return;
      setHm(m);
      setHy(y);
    }
  };

  const goToday = () => {
    setGy(todayG0.gy);
    setGm(todayG0.gm);
    setHy(todayH0.hy);
    setHm(todayH0.hm);
  };

  const atStart = mode === "g" ? gy === GREG_MIN && gm === 1 : hy === HIJRI_MIN && hm === 1;
  const atEnd = mode === "g" ? gy === GREG_MAX && gm === 12 : hy === HIJRI_MAX && hm === 12;

  const title = useMemo(() => {
    if (mode === "g") {
      const a = gToH({ gy, gm, gd: 1 });
      const b = gToH({ gy, gm, gd: new Date(gy, gm, 0).getDate() });
      const span =
        a.hm === b.hm
          ? HIJRI_MONTHS[a.hm - 1]
          : `${HIJRI_MONTHS[a.hm - 1]} – ${HIJRI_MONTHS[b.hm - 1]}`;
      return { main: `${GREG_MONTHS[gm - 1]} ${gy}`, sub: `${span} ${b.hy} هـ` };
    }
    const len = cells.filter((c) => c.inMonth).length;
    const first = cells.find((c) => c.inMonth);
    if (!first) return { main: "", sub: "" };
    const a = first.g;
    const b = dateFromG(hToG({ hy, hm, hd: len }));
    const bg = { gy: b.getFullYear(), gm: b.getMonth() + 1, gd: b.getDate() };
    const span =
      a.gm === bg.gm
        ? GREG_MONTHS[a.gm - 1]
        : `${GREG_MONTHS[a.gm - 1]} – ${GREG_MONTHS[bg.gm - 1]}`;
    return { main: `${HIJRI_MONTHS[hm - 1]} ${hy} هـ`, sub: `${span} ${bg.gy} م` };
  }, [mode, gy, gm, hy, hm, cells]);

  const selectCls =
    "cursor-pointer rounded-md border border-gold-500/30 bg-night-800 px-2.5 py-1.5 text-sm text-ivory-50 shadow-sm outline-none transition-colors hover:border-gold-500/50 focus:border-gold-500/70";

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <SectionHead
        id="calendar"
        kicker="التقويم الشهري"
        title="تقويم الشهر بالتاريخين معًا"
        desc="تصفّح أي شهر وترى كل يوم بهجريّه وميلاديّه — مع تمييز غُرّة الشهر الهجري والأيام البيض والمناسبات الإسلامية."
      />

      <Reveal>
        <div className="panel rounded-lg p-4 sm:p-6">
          {/* شريط التحكم */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-2 gap-1 rounded-md bg-night-900 p-1 shadow-inner">
              {(
                [
                  { key: "g", label: "عرض ميلادي" },
                  { key: "h", label: "عرض هجري" },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  onClick={() => setMode(t.key)}
                  className={`rounded px-4 py-1.5 text-sm font-semibold transition-all duration-300 ${
                    mode === t.key
                      ? "bg-gold-500 text-night-950 shadow"
                      : "text-sage-300 hover:bg-gold-500/15 hover:text-gold-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => step(-1)}
                disabled={atStart}
                aria-label="الشهر السابق"
                className="rounded-md border border-gold-500/30 bg-night-800 p-2 text-sage-400 shadow-sm transition-colors hover:border-gold-500/60 hover:text-gold-600 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <select value={mode === "g" ? gm : hm} onChange={(e) => (mode === "g" ? setGm(Number(e.target.value)) : setHm(Number(e.target.value)))} className={selectCls}>
                {(mode === "g" ? GREG_MONTHS : HIJRI_MONTHS).map((m, i) => (
                  <option key={m} value={i + 1}>{m}</option>
                ))}
              </select>
              <select value={mode === "g" ? gy : hy} onChange={(e) => (mode === "g" ? setGy(Number(e.target.value)) : setHy(Number(e.target.value)))} className={selectCls}>
                {range(mode === "g" ? GREG_MIN : HIJRI_MIN, mode === "g" ? GREG_MAX : HIJRI_MAX).map((y) => (
                  <option key={y} value={y}>{y} {mode === "g" ? "م" : "هـ"}</option>
                ))}
              </select>
              <button
                onClick={() => step(1)}
                disabled={atEnd}
                aria-label="الشهر التالي"
                className="rounded-md border border-gold-500/30 bg-night-800 p-2 text-sage-400 shadow-sm transition-colors hover:border-gold-500/60 hover:text-gold-600 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                onClick={goToday}
                className="rounded-md border border-gold-500/40 bg-gold-500/12 px-3 py-1.5 text-xs font-bold text-gold-600 transition-colors hover:bg-gold-500/22"
              >
                اليوم
              </button>
            </div>
          </div>

          {/* العنوان */}
          <div className="mb-4 text-center">
            <h3 className="font-display text-2xl text-ivory-50">{title.main}</h3>
            <p className="mt-0.5 text-sm font-medium text-gold-500">{title.sub}</p>
          </div>

          {/* رؤوس الأيام */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {WEEK_HEADER.map((w, i) => (
              <div
                key={w}
                className={`pb-2 text-center text-[10px] font-bold sm:text-xs ${
                  i === 6 ? "text-gold-600" : "text-sage-400"
                }`}
              >
                {w}
              </div>
            ))}

            {cells.map(({ g, h, stamp, inMonth, isFriday, occasion }, i) => {
              const isToday = stamp === todayStamp;
              const isWhite = h.hd >= 13 && h.hd <= 15;
              const isFirstH = h.hd === 1;
              const primary = mode === "g" ? g.gd : h.hd;
              const secondary = mode === "g" ? h.hd : g.gd;
              return (
                <div
                  key={i}
                  title={`${formatG(g)} = ${formatH(h)}${occasion ? ` · ${occasion.name}` : ""}`}
                  className={`relative flex min-h-[50px] flex-col items-center justify-center rounded-md border py-1.5 transition-all duration-200 sm:min-h-[62px] ${
                    !inMonth
                      ? "border-transparent opacity-35"
                      : isToday
                        ? "border-gold-500/70 bg-gold-500/18 shadow-[0_0_20px_-6px_rgba(172,127,38,0.55)] ring-1 ring-gold-500/40"
                        : isWhite
                          ? "border-gold-500/35 bg-gold-500/10 hover:border-gold-500/60"
                          : "border-gold-500/15 bg-night-800/80 hover:-translate-y-0.5 hover:border-gold-500/50"
                  }`}
                >
                  {isFirstH && inMonth && (
                    <svg viewBox="0 0 24 24" className="absolute top-1 start-1 h-3 w-3 text-gold-500" fill="currentColor" aria-hidden="true">
                      <path d="M15.5 4a9 9 0 1 0 0 16 7 7 0 1 1 0-16z" />
                    </svg>
                  )}
                  <span
                    className={`tabular text-sm font-bold leading-none sm:text-base ${
                      isToday ? "text-gold-700" : isFriday && inMonth ? "text-gold-600" : "text-ivory-50"
                    }`}
                  >
                    {primary}
                  </span>
                  <span className="tabular mt-1 text-[9px] leading-none text-sage-400 sm:text-[11px]">
                    {secondary}
                  </span>
                  {occasion && inMonth && (
                    <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-gold-500 shadow-[0_0_6px_rgba(172,127,38,0.9)]" />
                  )}
                </div>
              );
            })}
          </div>

          {/* مفتاح الرموز */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-gold-500/15 pt-4 text-[11px] text-sage-400 sm:text-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm border border-gold-500/70 bg-gold-500/20" /> اليوم
            </span>
            <span className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="h-3 w-3 text-gold-500" fill="currentColor"><path d="M15.5 4a9 9 0 1 0 0 16 7 7 0 1 1 0-16z" /></svg>
              غرّة شهر هجري
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm border border-gold-500/40 bg-gold-500/10" /> الأيام البيض (13–15)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" /> مناسبة إسلامية
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-sage-500">21</span> التاريخ المقابل (بالأسفل)
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
