import { ArrowDownLeft, ArrowDownRight, ArrowUpLeft, ArrowUpRight, BookOpenText, CalendarDays, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { formatGregorianDate, formatHijriDate } from "../lib/dates";
import { useLocale } from "../i18n";

interface HeroProps { now: Date }

export default function Hero({ now }: HeroProps) {
  const { locale, t } = useLocale();
  const DirectionArrow = locale === "ar" ? ArrowUpLeft : ArrowUpRight;
  const DiscoverArrow = locale === "ar" ? ArrowDownLeft : ArrowDownRight;
  const Chevron = locale === "ar" ? ChevronLeft : ChevronRight;

  return (
    <section id="home" className="hero-section shell">
      <div className="hero-copy">
        <div className="hero-kicker"><span className="pulse-dot" /> {t("heroKicker")}</div>
        <h1>{t("heroTitleFirst")}<br /><span>{t("heroTitleSecond")}</span></h1>
        <p className="hero-description">{t("heroDescription")}</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#quran"><BookOpenText size={18} /> {t("startReading")} <Chevron size={17} /></a>
          <a className="button button-quiet" href="#adhkar">{t("discoverAdhkar")} <DiscoverArrow size={17} /></a>
        </div>
        <div className="hero-note"><Sparkles size={15} /><span>{t("dailyTip")}</span></div>
      </div>

      <div id="today" className="hero-art" role="group" aria-label={t("heroArtAria")}>
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-moon"><span /></div>
        <div className="art-star star-one">✦</div>
        <div className="art-star star-two">✧</div>
        <div className="art-glow" />
        <div className="quran-plinth">
          <div className="plinth-top" />
          <div className="plinth-side" />
          <div className="quran-book">
            <div className="book-pages" />
            <div className="book-spine" />
            <div className="book-cover">
              <span className="book-corner top-right" />
              <span className="book-corner top-left" />
              <span className="book-corner bottom-right" />
              <span className="book-corner bottom-left" />
              <span className="book-emblem"><Sparkles size={20} /></span>
              <span className="book-title">الْقُرْآنُ<br />الْكَرِيمُ</span>
              <span className="book-rule" />
              <span className="book-subtitle">نُورٌ وَهُدًى</span>
            </div>
          </div>
        </div>
        <div className="art-float-card hijri-float">
          <span className="float-icon"><CalendarDays size={16} /></span>
          <span><small>{t("todayHijri")}</small><strong>{formatHijriDate(now, locale)}</strong></span>
        </div>
        <div className="art-float-card verse-float">
          <span className="verse-quote">﴿</span>
          <span><small>{t("todayVerse")}</small><strong lang="ar">{t("verseArabic")}</strong><em>{t("verseReference")}</em></span>
        </div>
        <div className="art-caption"><span className="caption-flourish">❋</span> {formatGregorianDate(now, locale)}</div>
      </div>

      <div className="hero-scroll-hint"><span>{t("discoverSakinah")}</span><DirectionArrow size={15} /></div>
    </section>
  );
}
