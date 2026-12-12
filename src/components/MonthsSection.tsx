import { MONTH_INFO } from "../lib/hijri";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

const AR_NUM = ["١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "١٠", "١١", "١٢"];

export default function MonthsSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <SectionHead
        id="months"
        kicker="أشهر السنة الهجرية"
        title="الأشهر الاثنا عشر ومعانيها"
        desc="السنة الهجرية اثنا عشر شهرًا قمريًا، منها أربعة حُرُم عظّمها الله تعالى: محرم ورجب وذو القعدة وذو الحجة."
      />

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {MONTH_INFO.map((m, i) => (
          <Reveal key={m.name} delay={(i % 4) * 70}>
            <div
              className={`group relative h-full overflow-hidden rounded-md border p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 ${
                m.sacred
                  ? "border-gold-500/50 bg-gradient-to-b from-gold-500/14 to-night-800 hover:border-gold-500/75 hover:shadow-[0_16px_36px_-16px_rgba(172,127,38,0.6)]"
                  : "border-gold-500/15 bg-night-800/90 hover:border-gold-500/40"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`font-display text-3xl leading-none transition-colors ${
                    m.sacred ? "text-gold-500" : "text-gold-500/60 group-hover:text-gold-500"
                  }`}
                >
                  {AR_NUM[i]}
                </span>
                {m.sacred && (
                  <span className="flex items-center gap-1 rounded-full border border-gold-500/50 bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold text-gold-700">
                    <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="currentColor" aria-hidden="true">
                      <path d="M15.5 4a9 9 0 1 0 0 16 7 7 0 1 1 0-16z" />
                    </svg>
                    شهر حرام
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-display text-2xl text-ivory-50">{m.name}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-sage-400">{m.meaning}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <p className="mx-auto mt-8 max-w-3xl rounded-md border border-gold-500/25 bg-night-800/90 p-4 text-center text-sm leading-relaxed text-sage-400 shadow-sm">
          قال تعالى:{" "}
          <span className="font-display text-base text-gold-600">
            ﴿إِنَّ عِدَّةَ الشُّهُورِ عِندَ اللَّهِ اثْنَا عَشَرَ شَهْرًا فِي كِتَابِ اللَّهِ يَوْمَ
            خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ مِنْهَا أَرْبَعَةٌ حُرُمٌ﴾
          </span>{" "}
          — التوبة: 36
        </p>
      </Reveal>
    </section>
  );
}
