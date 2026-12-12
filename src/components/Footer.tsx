import { formatH, gToH, getTodayG } from "../lib/hijri";
import { CrescentLogo } from "./Nav";

const LINKS = [
  { href: "#converter", label: "محوّل التاريخ" },
  { href: "#calendar", label: "التقويم الشهري" },
  { href: "#events", label: "المناسبات الإسلامية" },
  { href: "#quran", label: "القرآن الكريم" },
  { href: "#tasbih", label: "المسبحة الإلكترونية" },
  { href: "#adhkar", label: "الأذكار اليومية" },
  { href: "#qibla", label: "اتجاه القبلة" },
  { href: "#months", label: "الأشهر الهجرية" },
  { href: "#faq", label: "الأسئلة الشائعة" },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const todayH = gToH(getTodayG());

  return (
    <footer className="relative border-t border-gold-500/25 bg-night-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-400/60 to-transparent" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <a href="#converter" className="flex items-center gap-3">
            <span className="text-gold-300">
              <CrescentLogo className="h-10 w-10" />
            </span>
            <span className="font-display text-2xl text-cream-50">
              هجري <span className="text-gold-300">↔</span> ميلادي
            </span>
          </a>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-sage-300">
            موقع عربي لتحويل التاريخ بين التقويمين الهجري والميلادي، مع القرآن الكريم وبوصلة
            القبلة والأذكار والمسبحة الإلكترونية.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-display text-lg text-gold-300">أقسام الموقع</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-sage-300 transition-colors hover:text-gold-200">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-display text-lg text-gold-300">ملاحظة مهمة</h3>
          <p className="text-sm leading-relaxed text-sage-300">
            جميع الحسابات تتم محليًا في متصفحك وفق{" "}
            <b className="text-cream-100">تقويم أم القرى</b>، وقد يختلف التاريخ يومًا واحدًا بحسب
            الرؤية المحلية للهلال في بلدك.
          </p>
          <p className="mt-4 rounded-md border border-gold-500/25 bg-night-950/60 px-4 py-3 text-xs text-sage-200">
            التاريخ الهجري الآن: <b className="text-gold-300">{formatH(todayH)}</b>
          </p>
        </div>
      </div>

      <div className="border-t border-gold-500/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-sage-300">
          <p>© {year} هجري ↔ ميلادي — جميع الحقوق محفوظة</p>
          <p className="flex items-center gap-1.5">
            صُنع بإتقان
            <svg viewBox="0 0 24 24" className="h-3 w-3 text-gold-300" fill="currentColor" aria-hidden="true">
              <path d="M15.5 4a9 9 0 1 0 0 16 7 7 0 1 1 0-16z" />
            </svg>
            لخدمة التقويم الهجري
          </p>
        </div>
      </div>
    </footer>
  );
}
