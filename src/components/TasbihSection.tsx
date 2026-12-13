import { useEffect, useState } from "react";
import { Check, RotateCcw, Vibrate } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { useLocale } from "../i18n";

interface TasbihState { count: number; total: number; target: number; phrase: string }
const PHRASES = [
  { text: "سُبْحَانَ اللَّهِ", meaningKey: "meaningSubhan" },
  { text: "الْحَمْدُ لِلَّهِ", meaningKey: "meaningHamd" },
  { text: "اللَّهُ أَكْبَرُ", meaningKey: "meaningTakbir" },
  { text: "أَسْتَغْفِرُ اللَّهَ", meaningKey: "meaningIstighfar" },
] as const;
const STORAGE_KEY = "sakinah:tasbih:v1";

function readTasbih(): TasbihState {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!value || typeof value !== "object") return { count: 0, total: 0, target: 33, phrase: PHRASES[0].text };
    const data = value as Partial<TasbihState>;
    const count = Number.isFinite(data.count) && Number(data.count) >= 0 ? Number(data.count) : 0;
    const total = Number.isFinite(data.total) && Number(data.total) >= 0 ? Number(data.total) : 0;
    const target = [0, 33, 99, 100].includes(Number(data.target)) ? Number(data.target) : 33;
    const phrase = typeof data.phrase === "string" && PHRASES.some((entry) => entry.text === data.phrase) ? data.phrase : PHRASES[0].text;
    return { count: target ? Math.min(count, target) : count, total, target, phrase };
  } catch { return { count: 0, total: 0, target: 33, phrase: PHRASES[0].text }; }
}

export default function TasbihSection() {
  const { locale, t, formatNumber } = useLocale();
  const [state, setState] = useState<TasbihState>(readTasbih);
  const complete = state.target > 0 && state.count >= state.target;
  const progress = state.target > 0 ? Math.min(1, state.count / state.target) : 0;
  const radius = 88;
  const circumference = 2 * Math.PI * radius;
  const phraseMeaning = PHRASES.find((entry) => entry.text === state.phrase)?.meaningKey;

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* التخزين اختياري */ }
  }, [state]);

  const tap = () => {
    if (complete) return;
    setState((current) => ({ ...current, count: current.count + 1, total: current.total + 1 }));
    try { navigator.vibrate?.(complete || (state.target > 0 && state.count + 1 === state.target) ? [35, 45, 35] : 12); } catch { /* غير مدعوم */ }
  };

  const reset = () => setState((current) => ({ ...current, count: 0 }));

  return (
    <section id="tasbih" className="section-shell content-section tasbih-section">
      <SectionHeading eyebrow={t("tasbihEyebrow")} title={t("tasbihTitle")} description={t("tasbihDescription")} icon={<Vibrate size={15} />} />

      <div className="tasbih-panel">
        <div className="tasbih-ritual">
          <span className="ritual-mark">✧</span>
          <p lang="ar">«{t("tasbihVerse")}»</p>
          {locale === "fr" && <small className="tasbih-verse-translation">{t("tasbihVerseMeaning")}</small>}
          <small>{t("tasbihVerseReference")}</small>
          <div className="tasbih-side-note"><span className="side-note-icon"><Vibrate size={17} /></span><span><strong>{t("tasbihSingleTap")}</strong><small>{t("tasbihVibration")}</small></span></div>
        </div>

        <div className="tasbih-counter-area">
          <div className="phrase-pills" role="group" aria-label={t("chooseDhikr")}>
            {PHRASES.map(({ text }) => <button className={state.phrase === text ? "phrase-selected" : ""} type="button" key={text} onClick={() => setState((current) => ({ ...current, phrase: text, count: 0 }))}>{text}</button>)}
          </div>
          <button className={`tasbih-counter ${complete ? "counter-complete" : ""}`} type="button" onClick={tap} disabled={complete} aria-label={t("pressToTasbih")}>
            <svg className="counter-ring" viewBox="0 0 200 200" aria-hidden="true">
              <circle className="ring-track" cx="100" cy="100" r={radius} />
              <circle className="ring-progress" cx="100" cy="100" r={radius} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)} />
            </svg>
            <span className="counter-center">
              {complete ? <Check size={32} /> : <strong>{formatNumber(state.count)}</strong>}
              <small>{complete ? t("accept") : state.target ? t("from", { count: formatNumber(state.target) }) : t("pressToTasbih")}</small>
            </span>
          </button>
          <p className="tasbih-current-phrase" lang="ar" dir="rtl">{state.phrase}</p>
          {locale === "fr" && phraseMeaning && <p className="tasbih-current-meaning" lang="fr" dir="ltr">{t(phraseMeaning)}</p>}
          <div className="tasbih-controls">
            <div className="target-select" role="group" aria-label={t("target")}>
              {[33, 99, 100, 0].map((target) => <button className={state.target === target ? "target-active" : ""} type="button" key={target} onClick={() => setState((current) => ({ ...current, target, count: 0 }))}>{target === 0 ? t("noTarget") : formatNumber(target)}</button>)}
            </div>
            <button className="reset-button" type="button" onClick={reset}><RotateCcw size={15} /> {t("resetRound")}</button>
          </div>
          <div className="tasbih-total"><span>{t("tasbihTotal")}</span><strong>{formatNumber(state.total)}</strong></div>
        </div>
      </div>
    </section>
  );
}
