const LINKS = [
  { href: "#converter", label: "المحوّل" },
  { href: "#calendar", label: "التقويم" },
  { href: "#events", label: "المناسبات" },
  { href: "#quran", label: "القرآن" },
  { href: "#tasbih", label: "المسبحة" },
  { href: "#adhkar", label: "الأذكار" },
  { href: "#qibla", label: "القبلة" },
  { href: "#months", label: "الأشهر" },
  { href: "#about", label: "عن التقويم" },
  { href: "#faq", label: "الأسئلة" },
];

export function CrescentLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M31.5 5.5a19.5 19.5 0 1 0 0 37 15.5 15.5 0 1 1 0-37z"
        fill="currentColor"
      />
      <path
        d="M35 17.5l1.9 4.1 4.1 1.9-4.1 1.9-1.9 4.1-1.9-4.1-4.1-1.9 4.1-1.9z"
        fill="#f1dca4"
      />
    </svg>
  );
}

export default function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-gold-500/20 bg-night-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="#converter" className="group flex items-center gap-2.5 sm:gap-3">
          <span className="text-gold-300 transition-transform duration-500 group-hover:-rotate-12">
            <CrescentLogo className="h-8 w-8 sm:h-9 sm:w-9" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg text-cream-50 sm:text-xl">
              هجري <span className="text-gold-300">↔</span> ميلادي
            </span>
            <span className="hidden text-[11px] tracking-wide text-sage-300 sm:block">
              تقويم أم القرى · تحويل دقيق للتواريخ
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-md px-2.5 py-2 text-[13px] text-sage-300 transition-colors hover:bg-gold-500/15 hover:text-gold-200"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>

      {/* روابط مصغرة للجوال والشاشات المتوسطة */}
      <nav className="flex gap-1.5 overflow-x-auto px-4 pb-2.5 lg:hidden">
        {LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="shrink-0 rounded-full border border-gold-500/25 px-3 py-1 text-xs text-sage-300 transition-colors hover:border-gold-400/50 hover:text-gold-200"
          >
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
