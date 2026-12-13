import { BookOpen, CalendarDays, Compass, Heart, MoonStar, Sunrise } from "lucide-react";
import { useLocale } from "../i18n";

const features = [
  { href: "#quran", title: "featureQuranTitle", desc: "featureQuranDesc", Icon: BookOpen, tone: "mint" },
  { href: "#adhkar", title: "featureAdhkarTitle", desc: "featureAdhkarDesc", Icon: MoonStar, tone: "gold" },
  { href: "#prayers", title: "featurePrayerTitle", desc: "featurePrayerDesc", Icon: Sunrise, tone: "sand" },
  { href: "#qibla", title: "featureQiblaTitle", desc: "featureQiblaDesc", Icon: Compass, tone: "blue" },
  { href: "#tasbih", title: "featureTasbihTitle", desc: "featureTasbihDesc", Icon: Heart, tone: "rose" },
  { href: "#today", title: "featureDateTitle", desc: "featureDateDesc", Icon: CalendarDays, tone: "mint" },
] as const;

export default function FeatureStrip() {
  const { t } = useLocale();
  return (
    <section className="feature-strip shell" aria-label={t("featuresLabel")}>
      {features.map(({ href, title, desc, Icon, tone }) => (
        <a className="feature-link" href={href} key={href}>
          <span className={`feature-icon feature-${tone}`}><Icon size={19} strokeWidth={1.7} /></span>
          <span className="feature-copy"><strong>{t(title)}</strong><small>{t(desc)}</small></span>
        </a>
      ))}
    </section>
  );
}
