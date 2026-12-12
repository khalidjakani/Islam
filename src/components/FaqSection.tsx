import { useState } from "react";
import {
  HIJRI_MONTHS,
  WEEKDAYS,
  formatG,
  formatH,
  gToH,
  getTodayG,
} from "../lib/hijri";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

export default function FaqSection() {
  const [open, setOpen] = useState<number>(0);

  const todayG = getTodayG();
  const todayH = gToH(todayG);
  const weekday = WEEKDAYS[new Date().getDay()];

  const items = [
    {
      q: "ما هو تاريخ اليوم الهجري؟",
      a: `اليوم ${weekday} ${formatG(todayG)} يوافق ${formatH(todayH)} في التقويم الهجري. يُحدَّث هذا التاريخ تلقائيًا كل يوم على هذه الصفحة، ويُعرض أيضًا في الشريط العلوي للموقع.`,
    },
    {
      q: "في أي شهر هجري نحن الآن؟",
      a: `نحن الآن في شهر ${HIJRI_MONTHS[todayH.hm - 1]}، وهو الشهر رقم ${todayH.hm} من شهور السنة الهجرية ${todayH.hy}، والتاريخ اليوم هو ${todayH.hd} منه.`,
    },
    {
      q: "كيف يعمل التقويم الهجري؟",
      a: "التقويم الهجري تقويم قمري: يبدأ كل شهر بولادة الهلال ويستمر 29 أو 30 يومًا، فتكون السنة 354 أو 355 يومًا. أما التقويم الميلادي فشمسيٌّ يتبع دورة الأرض حول الشمس بـ365 أو 366 يومًا. المحوّل في هذه الصفحة ينقل التاريخ بين النظامين في الاتجاهين وفق تقويم أم القرى.",
    },
    {
      q: "لماذا تتقدّم المناسبات الإسلامية كل عام؟",
      a: "لأن السنة الهجرية أقصر من الميلادية بنحو 11 يومًا، فيتقدّم رمضان والعيدان وعاشوراء وغيرها قرابة عشرة أيام إلى أحد عشر يومًا في التقويم الميلادي كل سنة، وتكمل دورةً كاملة على فصول السنة في نحو 33 عامًا.",
    },
    {
      q: "متى يبدأ اليوم الهجري؟",
      a: "يبدأ اليوم الهجري عند غروب الشمس لا عند منتصف الليل؛ فالليلة تسبق اليوم. لذلك تدخل الليلةُ التالية في تاريخ الغد الهجري: فمثلًا ليلة الجمعة بعد غروب شمس الخميس تُحسب من يوم الجمعة. لهذا نعرض في أعلى الصفحة تنبيهًا بأن المساء يدخل في تاريخ الغد.",
    },
    {
      q: "كيف يُحدَّد أول الشهر الهجري؟",
      a: "بطريقتين تتعايشان معًا: تحرّي رؤية الهلال بالعين (الرؤية الشرعية) ويعتمدها كثير من الدول، والحساب الفلكي المسبق. يعتمد هذا الموقع تقويم أم القرى المبني على الحساب الفلكي، وقد تعلن بعض الدول بداية الشهر قبل ذلك بيوم أو بعده بحسب الرؤية المحلية.",
    },
    {
      q: "ما هي الأيام البيض ولماذا سُمّيت بذلك؟",
      a: "هي أيام 13 و14 و15 من كل شهر هجري، وهي ليالي اكتمال القمر حين يضيء الليل كله بالبياض، ومن هنا جاء الاسم. ويُسنّ صيامها؛ قال ﷺ: «صيام ثلاثة أيام من كل شهر صيام الدهر». تجد مواعيدها القادمة في قسم المناسبات أعلاه.",
    },
  ];

  return (
    <section className="mx-auto max-w-4xl px-4 pb-20">
      <SectionHead
        id="faq"
        kicker="أسئلة شائعة"
        title="كل ما تريد معرفته عن التقويم الهجري"
      />

      <div className="space-y-3">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <Reveal key={i} delay={i * 40}>
              <div
                className={`overflow-hidden rounded-md border shadow-sm transition-colors duration-300 ${
                  isOpen ? "border-gold-500/50 bg-night-800" : "border-gold-500/15 bg-night-800/90 hover:border-gold-500/40"
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start"
                  aria-expanded={isOpen}
                >
                  <span className={`text-sm font-semibold sm:text-base ${isOpen ? "text-gold-700" : "text-ivory-50"}`}>
                    {item.q}
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    className={`h-5 w-5 shrink-0 text-gold-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-gold-500/15 px-5 pb-5 pt-4 text-sm leading-loose text-sage-400">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
