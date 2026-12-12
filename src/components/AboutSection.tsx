import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

const ROWS: [string, string, string][] = [
  ["نوع التقويم", "قمري — يتبع منازل القمر والأهلّة", "شمسي — يتبع دورة الأرض حول الشمس"],
  ["عدد أيام السنة", "354 أو 355 يومًا", "365 أو 366 يومًا"],
  ["الفرق السنوي", "أقصر بنحو 11 يومًا كل سنة", "—"],
  ["بداية اليوم", "من غروب الشمس", "من منتصف الليل"],
  ["عدد الأشهر", "12 شهرًا، كلٌّ 29 أو 30 يومًا", "12 شهرًا، من 28 إلى 31 يومًا"],
  ["بداية التأريخ", "الهجرة النبوية سنة 622 م", "التقويم الميلادي (الغريغوري)"],
];

export default function AboutSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <SectionHead
        id="about"
        kicker="دليل موجز"
        title="ما هو التقويم الهجري؟"
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Reveal>
          <div className="panel h-full rounded-lg p-6">
            <h3 className="mb-3 font-display text-2xl text-gold-600">الهجرة بدايةَ التاريخ</h3>
            <p className="text-sm leading-loose text-sage-400">
              التقويم الهجري (الحِجْري) هو تقويم المسلمين، جعل أمير المؤمنين{" "}
              <b className="text-ivory-50">عمر بن الخطاب رضي الله عنه</b> بدايتَه سنةَ هجرةِ النبي
              محمد ﷺ من مكة إلى المدينة المنورة، الموافقة لسنة{" "}
              <b className="text-gold-600">622 ميلادية</b>. وهو تقويم قمريٌّ خالص: يبدأ كل شهرٍ فيه
              بظهور الهلال بعد الاقتران، ويدوم 29 أو 30 يومًا بحسب رؤية القمر أو الحساب الفلكي.
            </p>
            <p className="mt-3 text-sm leading-loose text-sage-400">
              ولأن السنة الهجرية أقصر من الميلادية بنحو <b className="text-gold-600">11 يومًا</b>،
              فإن المناسبات الإسلامية — رمضان والعيدين والحج — تتقدّم كل عامٍ في التقويم الميلادي،
              وتدور على فصول السنة كاملة في نحو <b className="text-gold-600">33 سنة</b>.
            </p>
            <p className="mt-4 rounded-md bg-night-900 p-3.5 text-xs leading-relaxed text-sage-300">
              يعتمد هذا الموقع حسابات <b className="text-gold-300">تقويم أم القرى</b> المعتمد في
              المملكة العربية السعودية؛ وتعتمد بعض الدول (كالمغرب) الرؤية المحلية للهلال، لذا قد
              يختلف التاريخ يومًا واحدًا زيادةً أو نقصانًا.
            </p>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="panel overflow-hidden rounded-lg">
            <div className="border-b border-gold-500/15 px-6 py-4">
              <h3 className="font-display text-2xl text-gold-600">هجري × ميلادي — مقارنة</h3>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-night-900 text-xs text-sage-300">
                  <th className="px-4 py-3 text-start font-semibold">وجه المقارنة</th>
                  <th className="px-4 py-3 text-start font-semibold text-gold-300">الهجري</th>
                  <th className="px-4 py-3 text-start font-semibold">الميلادي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold-500/10">
                {ROWS.map(([k, h, g]) => (
                  <tr key={k} className="transition-colors hover:bg-gold-500/8">
                    <td className="px-4 py-3 text-xs font-semibold text-sage-400">{k}</td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-ivory-50">{h}</td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-ivory-100">{g}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
