import { useState } from "react";
import { BookOpen, Compass, Heart, Languages, Menu, MoonStar, X } from "lucide-react";
import { useLocale } from "../i18n";

const links = [
  { href: "#quran", labelKey: "navQuran", Icon: BookOpen },
  { href: "#adhkar", labelKey: "navAdhkar", Icon: MoonStar },
  { href: "#qibla", labelKey: "navQibla", Icon: Compass },
  { href: "#tasbih", labelKey: "navTasbih", Icon: Heart },
] as const;

export default function Header() {
  const [open, setOpen] = useState(false);
  const { locale, setLocale, t } = useLocale();

  return (
    <header className="site-header">
      <div className="header-inner shell">
        <a className="brand" href="#home" aria-label={t("homeAria")}>
          <span className="brand-mark" aria-hidden="true"><MoonStar size={22} strokeWidth={1.7} /></span>
          <span className="brand-copy">
            <strong>سَكينة</strong>
            <small>{t("brandSubtitle")}</small>
          </span>
        </a>

        <nav className="desktop-nav" aria-label={t("mainNav")}>
          {links.map(({ href, labelKey }) => <a key={href} href={href}>{t(labelKey)}</a>)}
        </nav>

        <div className="header-actions">
          <label className="language-switch">
            <Languages size={16} aria-hidden="true" />
            <span className="sr-only">{t("languageLabel")}</span>
            <select aria-label={t("languageLabel")} value={locale} onChange={(event) => setLocale(event.target.value as "ar" | "fr")}>
              <option value="ar">{t("arabicLanguage")}</option>
              <option value="fr">{t("frenchLanguage")}</option>
            </select>
          </label>
          <a className="header-cta" href="#prayers"><span className="status-dot" /> {t("startToday")}</a>
          <button
            type="button"
            className="mobile-menu-button"
            aria-label={open ? t("menuClose") : t("menuOpen")}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="mobile-nav shell" aria-label={t("mobileNav")}>
          {links.map(({ href, labelKey, Icon }) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              <Icon size={17} strokeWidth={1.8} /> {t(labelKey)}
            </a>
          ))}
          <a href="#prayers" onClick={() => setOpen(false)}><Compass size={17} strokeWidth={1.8} /> {t("navPrayers")}</a>
        </nav>
      )}
    </header>
  );
}
