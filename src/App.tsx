import { ArrowUpLeft, ArrowUpRight, Heart, MoonStar, Sparkles } from "lucide-react";
import AdhkarSection from "./components/AdhkarSection";
import FeatureStrip from "./components/FeatureStrip";
import Header from "./components/Header";
import Hero from "./components/Hero";
import PrayerTimes from "./components/PrayerTimes";
import QiblaSection from "./components/QiblaSection";
import QuranSection from "./components/QuranSection";
import TasbihSection from "./components/TasbihSection";
import { localDateKey } from "./lib/dates";
import { useToday } from "./hooks/useToday";
import { useLocale } from "./i18n";

function Footer() {
  const { locale, t } = useLocale();
  const Arrow = locale === "ar" ? ArrowUpLeft : ArrowUpRight;
  return (
    <footer className="site-footer">
      <div className="footer-top shell">
        <a className="brand footer-brand" href="#home"><span className="brand-mark"><MoonStar size={20} /></span><span className="brand-copy"><strong>سَكينة</strong><small>{t("footerSubtitle")}</small></span></a>
        <p>{t("footerTagline")}</p>
        <a className="back-to-top" href="#home">{t("backToTop")} <Arrow size={15} /></a>
      </div>
      <div className="footer-bottom shell">
        <span>© {new Date().getFullYear()} سكينة</span>
        <span><Sparkles size={13} /> {t("footerArabicSpirit")}</span>
        <span>{t("footerSources")}</span>
        <span className="developer-credit">{t("credit")}</span>
      </div>
    </footer>
  );
}

function ClosingBanner() {
  const { locale, t } = useLocale();
  const Arrow = locale === "ar" ? ArrowUpLeft : ArrowUpRight;
  return (
    <section className="closing-shell shell">
      <div className="closing-banner">
        <span className="closing-orbit" /><span className="closing-symbol"><Heart size={21} /></span>
        <div><span className="section-eyebrow">{t("closingEyebrow")}</span><h2>{t("closingTitle")}</h2><p>{t("closingDescription")}</p></div>
        <a className="button button-primary" href="#quran">{t("startNow")} <Arrow size={16} /></a>
        <span className="closing-spark">✦</span>
      </div>
    </section>
  );
}

export default function App() {
  const now = useToday();
  const dateKey = localDateKey(now);
  const { t } = useLocale();

  return (
    <>
      <a className="skip-link" href="#main-content">{t("skipToContent")}</a>
      <Header />
      <main id="main-content">
        <Hero now={now} />
        <FeatureStrip />
        <PrayerTimes now={now} />
        <QuranSection />
        <AdhkarSection dateKey={dateKey} />
        <QiblaSection />
        <TasbihSection />
        <ClosingBanner />
      </main>
      <Footer />
    </>
  );
}
