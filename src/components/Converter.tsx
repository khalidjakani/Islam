import { useMemo, useState } from "react";
import {
  GREG_MAX,
  GREG_MIN,
  GREG_MONTHS,
  HIJRI_MAX,
  HIJRI_MIN,
  HIJRI_MONTHS,
  dateFromG,
  diffDays,
  formatG,
  formatH,
  gToH,
  getTodayG,
  hToG,
  hijriMonthLength,
  relDaysLabel,
  todayMidnight,
  weekdayOfG,
  type GregDate,
  type HijriDate,
} from "../lib/hijri";

type Mode = "h2g" | "g2h";

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

function Select({
  value,
  onChange,
  children,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-sage-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer rounded-md border border-gold-500/15 bg-night-800 px-3 py-2.5 text-sm text-ivory-50 outline-none transition-colors hover:border-gold-500/35 focus:border-gold-500/60 focus:ring-2 focus:ring-gold-500/20"
      >
        {children}
      </select>
    </label>
  );
}

export default function Converter() {
  const todayG = getTodayG();
  const todayH = gToH(todayG);

  const [mode, setMode] = useState<Mode>("h2g");
  const [hIn, setHIn] = useState<HijriDate>(todayH);
  const [gIn, setGIn] = useState<GregDate>(todayG);
  const [copied, setCopied] = useState(false);

  const hMonthLen = useMemo(() => hijriMonthLength(hIn.hy, hIn.hm), [hIn.hy, hIn.hm]);
  const gMonthLen = useMemo(() => new Date(gIn.gy, gIn.gm, 0).getDate(), [gIn.gy, gIn.gm]);
  const hd = Math.min(hIn.hd, hMonthLen);
  const gd = Math.min(gIn.gd, gMonthLen);

  const result = useMemo(() => {
    try {
      if (mode === "h2g") {
        const hijri: HijriDate = { ...hIn, hd };
        return { hijri, greg: hToG(hijri) };
      }
      const greg: GregDate = { ...gIn, gd };
      return { hijri: gToH(greg), greg };
    } catch {
      return null;
    }
  }, [mode, hIn, gIn, hd, gd]);

  if (!result) return null;

  const rel = diffDays(todayMidnight(), dateFromG(result.greg));
  const weekday = weekdayOfG(result.greg);
  const copyText = `${weekday} ${formatH(result.hijri)} يوافق ${formatG(result.greg)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = copyText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div id="converter-box" className="panel relative overflow-hidden rounded-lg">
      {/* زخرفة علوية */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-500/60 to-transparent" />
      <div className="border-b border-gold-500/10 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-gold-400" aria-hidden="true">
            <path
              d="M12 1.5l2.3 6.2 6.2 2.3-6.2 2.3L12 18.5l-2.3-6.2-6.2-2.3 6.2-2.3z"
              fill="currentColor"
              opacity="0.9"
            />
          </svg>
          <div>
            <h2 className="font-display text-xl text-ivory-50">محوّل التاريخ</h2>
            <p className="text-xs text-sage-400">بين التقويم الهجري والميلادي في الاتجاهين</p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {/* تبديل الاتجاه */}
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-md border border-gold-500/15 bg-night-900 p-1">
          {(
            [
              { key: "h2g", label: "هجري ← ميلادي" },
              { key: "g2h", label: "ميلادي ← هجري" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setMode(t.key)}
              className={`rounded px-3 py-2 text-sm font-semibold transition-all duration-300 ${
                mode === t.key
                  ? "bg-gold-500 text-night-950 shadow-[0_6px_18px_-6px_rgba(217,164,65,0.6)]"
                  : "text-sage-300 hover:bg-gold-500/10 hover:text-gold-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* المدخلات */}
        <div className="grid grid-cols-3 gap-3">
          {mode === "h2g" ? (
            <>
              <Select label="اليوم" value={hd} onChange={(v) => setHIn((s) => ({ ...s, hd: v }))}>
                {range(1, hMonthLen).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
              <Select label="الشهر الهجري" value={hIn.hm} onChange={(v) => setHIn((s) => ({ ...s, hm: v }))}>
                {HIJRI_MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </Select>
              <Select label="السنة" value={hIn.hy} onChange={(v) => setHIn((s) => ({ ...s, hy: v }))}>
                {range(HIJRI_MIN, HIJRI_MAX).map((y) => (
                  <option key={y} value={y}>
                    {y} هـ
                  </option>
                ))}
              </Select>
            </>
          ) : (
            <>
              <Select label="اليوم" value={gd} onChange={(v) => setGIn((s) => ({ ...s, gd: v }))}>
                {range(1, gMonthLen).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
              <Select label="الشهر الميلادي" value={gIn.gm} onChange={(v) => setGIn((s) => ({ ...s, gm: v }))}>
                {GREG_MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </Select>
              <Select label="السنة" value={gIn.gy} onChange={(v) => setGIn((s) => ({ ...s, gy: v }))}>
                {range(GREG_MIN, GREG_MAX).map((y) => (
                  <option key={y} value={y}>
                    {y} م
                  </option>
                ))}
              </Select>
            </>
          )}
        </div>

        {/* النتيجة */}
        <div className="relative mt-5 overflow-hidden rounded-md border border-gold-500/25 bg-gradient-to-b from-night-700/80 to-night-800/90 p-5 text-center">
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-l from-transparent via-gold-400/50 to-transparent" />
          <p className="mb-1 text-xs font-medium text-gold-400">{weekday}</p>
          <p className="font-display text-2xl leading-relaxed text-ivory-50 sm:text-[27px]">
            {formatH(result.hijri)}
          </p>
          <p className="my-2 flex items-center justify-center gap-3 text-gold-500/70">
            <span className="h-px w-10 bg-gold-500/30" />
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M12 4a8 8 0 1 0 0 16 6.5 6.5 0 1 1 0-16z" />
            </svg>
            <span className="h-px w-10 bg-gold-500/30" />
          </p>
          <p className="text-lg font-semibold text-gold-600">{formatG(result.greg)}</p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                rel === 0
                  ? "bg-gold-500 text-night-950"
                  : "border border-gold-500/35 bg-gold-500/12 text-gold-700"
              }`}
            >
              {relDaysLabel(rel)}
            </span>
            <button
              onClick={copy}
              className="flex items-center gap-1.5 rounded-full border border-sage-500/40 px-3 py-1 text-xs text-sage-400 transition-all hover:border-gold-500/60 hover:text-gold-600"
            >
              {copied ? (
                <>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-gold-400" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  تم النسخ
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M5 15V6a2 2 0 0 1 2-2h9" />
                  </svg>
                  نسخ النتيجة
                </>
              )}
            </button>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-sage-500">
          التحويل وفق تقويم أم القرى — النطاق المدعوم: {HIJRI_MIN}–{HIJRI_MAX} هـ ({GREG_MIN}–
          {GREG_MAX} م)
        </p>
      </div>
    </div>
  );
}
