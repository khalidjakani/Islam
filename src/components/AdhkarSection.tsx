import { useEffect, useMemo, useState } from "react";
import { Check, MoonStar, RotateCcw, SunMedium } from "lucide-react";
import { ADHKAR, type DhikrCategory } from "../data/adhkar";
import { ADHKAR_FRENCH } from "../data/adhkarFrench";
import { useLocale } from "../i18n";
import SectionHeading from "./SectionHeading";

interface AdhkarSectionProps { dateKey: string }
interface Progress { dateKey: string; counts: Record<string, number> }

const CATEGORY_TRANSLATIONS = {
  morning: ["categoryMorning", "categoryMorningHint"],
  evening: ["categoryEvening", "categoryEveningHint"],
  "after-prayer": ["categoryPrayer", "categoryPrayerHint"],
  sleep: ["categorySleep", "categorySleepHint"],
} as const;

const SOURCE_TRANSLATIONS: Record<string, string> = {
  "صحيح مسلم": "Sahih Muslim",
  "صحيح البخاري": "Sahih al-Bukhari",
  "سنن أبي داود والترمذي": "Sunan Abi Dawud et At-Tirmidhi",
  "سنن أبي داود": "Sunan Abi Dawud",
};

function readDailyProgress(storageKey: string): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, value]) => typeof value === "number" && Number.isFinite(value) && value >= 0)) as Record<string, number>;
  } catch { return {}; }
}

function CategoryIcon({ id }: { id: string }) {
  if (id === "morning") return <SunMedium size={18} />;
  if (id === "evening" || id === "sleep") return <MoonStar size={18} />;
  return <MoonStar size={18} />;
}

export default function AdhkarSection({ dateKey }: AdhkarSectionProps) {
  const { locale, t, formatNumber } = useLocale();
  const [activeCategory, setActiveCategory] = useState<DhikrCategory>(ADHKAR[0]);
  const storageKey = `sakinah:adhkar:${dateKey}`;
  const [progress, setProgress] = useState<Progress>(() => ({ dateKey, counts: readDailyProgress(storageKey) }));
  const counts = progress.dateKey === dateKey ? progress.counts : {};

  useEffect(() => {
    if (progress.dateKey !== dateKey) setProgress({ dateKey, counts: readDailyProgress(storageKey) });
  }, [dateKey, progress.dateKey, storageKey]);

  useEffect(() => {
    if (progress.dateKey !== dateKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(progress.counts)); } catch { /* التخزين اختياري */ }
  }, [dateKey, progress, storageKey]);

  const completed = activeCategory.items.filter((item) => (counts[item.id] ?? 0) >= item.repetitions).length;
  const total = activeCategory.items.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const overall = useMemo(() => ADHKAR.reduce((sum, category) => sum + category.items.filter((item) => (counts[item.id] ?? 0) >= item.repetitions).length, 0), [counts]);

  const increment = (id: string, repetitions: number) => {
    setProgress((current) => {
      const currentCounts = current.dateKey === dateKey ? current.counts : readDailyProgress(storageKey);
      const next = Math.min((currentCounts[id] ?? 0) + 1, repetitions);
      return { dateKey, counts: { ...currentCounts, [id]: next } };
    });
    try { navigator.vibrate?.(8); } catch { /* غير مدعوم */ }
  };

  const resetCategory = () => {
    setProgress((current) => {
      const nextCounts = { ...(current.dateKey === dateKey ? current.counts : {}) };
      activeCategory.items.forEach((item) => delete nextCounts[item.id]);
      return { dateKey, counts: nextCounts };
    });
  };

  return (
    <section id="adhkar" className="section-shell content-section adhkar-section">
      <SectionHeading eyebrow={t("adhkarEyebrow")} title={t("adhkarTitle")} description={t("adhkarDescription")} icon={<MoonStar size={15} />} />

      <div className="adhkar-layout">
        <aside className="adhkar-sidebar">
          <div className="adhkar-sidebar-top"><span className="sidebar-symbol"><MoonStar size={19} /></span><span><strong>{t("todayWird")}</strong><small>{formatNumber(overall)} {t("completedCount")}</small></span></div>
          <div className="sidebar-progress"><span style={{ width: `${Math.min(100, overall / ADHKAR.reduce((sum, category) => sum + category.items.length, 0) * 100)}%` }} /></div>
          <nav className="category-list" aria-label={t("adhkarCategoriesAria")}>
            {ADHKAR.map((category) => {
              const done = category.items.filter((item) => (counts[item.id] ?? 0) >= item.repetitions).length;
              const [titleKey, hintKey] = CATEGORY_TRANSLATIONS[category.id as keyof typeof CATEGORY_TRANSLATIONS];
              return (
                <button className={`category-button ${category.id === activeCategory.id ? "category-active" : ""}`} type="button" key={category.id} onClick={() => setActiveCategory(category)}>
                  <span className="category-icon"><CategoryIcon id={category.id} /></span>
                  <span className="category-copy"><strong>{t(titleKey)}</strong><small>{t(hintKey)}</small></span>
                  <span className="category-count">{formatNumber(done)}/{formatNumber(category.items.length)}</span>
                </button>
              );
            })}
          </nav>
          <p className="adhkar-tip"><span>✦</span> {t("adhkarTip")}</p>
        </aside>

        <div className="adhkar-main">
          <div className="adhkar-heading-row">
            <div><span className="section-eyebrow"><span className="eyebrow-line" />{t("currentWird")}</span><h3>{t(CATEGORY_TRANSLATIONS[activeCategory.id as keyof typeof CATEGORY_TRANSLATIONS][0])}</h3></div>
            <div className="adhkar-progress-count"><strong>{formatNumber(completed)}<small> / {formatNumber(total)}</small></strong><button type="button" aria-label={t("resetCategory")} onClick={resetCategory}><RotateCcw size={15} /></button></div>
          </div>
          <div className="adhkar-progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t("resetProgress", { percent })}><span style={{ width: `${percent}%` }} /></div>
          <div className="dhikr-list">
            {activeCategory.items.map((item, index) => {
              const count = Math.min(counts[item.id] ?? 0, item.repetitions);
              const isComplete = count >= item.repetitions;
              const itemProgress = Math.round((count / item.repetitions) * 100);
              return (
                <article className={`dhikr-card ${isComplete ? "dhikr-complete" : ""}`} key={item.id}>
                  <div className="dhikr-card-top"><span className="dhikr-index">{formatNumber(index + 1)}</span><span className="dhikr-source">{locale === "fr" ? SOURCE_TRANSLATIONS[item.source] ?? item.source : item.source}</span></div>
                  <p className="dhikr-text" lang="ar" dir="rtl">{item.text}</p>
                  {locale === "fr" && <p className="dhikr-translation" lang="fr" dir="ltr"><span>{t("translationOfMeaning")}</span>{ADHKAR_FRENCH[item.id]}</p>}
                  <div className="dhikr-card-bottom">
                    <span className="repeat-hint">{t("repeatLabel")} <b>{formatNumber(item.repetitions)}</b> {item.repetitions === 1 ? t("once") : t("times")}</span>
                    <button className="dhikr-tap" type="button" disabled={isComplete} aria-label={isComplete ? t("dhikrCompleteAria") : t("dhikrTapAria", { count: formatNumber(count + 1), total: formatNumber(item.repetitions) })} onClick={() => increment(item.id, item.repetitions)}>
                      {isComplete ? <><Check size={15} /> {t("completed")}</> : <><span>{formatNumber(count)}<i> / {formatNumber(item.repetitions)}</i></span><b>{t("tasbihButton")}</b></>}
                    </button>
                  </div>
                  <div className="dhikr-item-progress"><span style={{ width: `${itemProgress}%` }} /></div>
                </article>
              );
            })}
          </div>
          <p className="content-disclaimer">{t("adhkarDisclaimer")}</p>
        </div>
      </div>
    </section>
  );
}
