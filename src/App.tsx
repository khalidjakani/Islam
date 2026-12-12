import { useState } from "react";
import { ArrowDown, ArrowLeft, BookOpen, CalendarDays, Check, ChevronLeft, Clock3, Compass, Heart, LocateFixed, Menu, MoonStar, Sparkles, Sunrise, Sunset, X } from "lucide-react";
import Hero from "./components/Hero";
import CalendarSection from "./components/CalendarSection";
import EventsSection from "./components/EventsSection";
import QuranSection from "./components/QuranSection";
import TasbihSection from "./components/TasbihSection";
import AdhkarSection from "./components/AdhkarSection";
import QiblaSection from "./components/QiblaSection";
import MonthsSection from "./components/MonthsSection";
import FaqSection from "./components/FaqSection";
import { formatH, gToH, getTodayG } from "./lib/hijri";
import "./landing.css";

const links = [
  ["#home", "الرئيسية"], ["#prayer", "مواقيت الصلاة"], ["#quran", "القرآن الكريم"],
  ["#adhkar", "الأذكار"], ["#calendar", "التقويم الهجري"],
];
const tools = [
  { icon: BookOpen, title: "القرآن الكريم", desc: "اقرأ وتدبّر آيات الله", href: "#quran", color: "mint", number: "01" },
  { icon: Clock3, title: "مواقيت الصلاة", desc: "صلاتك في وقتها، أينما كنت", href: "#prayer", color: "sand", number: "02" },
  { icon: Sparkles, title: "الأذكار اليومية", desc: "حصّن يومك بذكر الله", href: "#adhkar", color: "lilac", number: "03" },
  { icon: Compass, title: "اتجاه القبلة", desc: "اعرف وجهتك بكل سهولة", href: "#qibla", color: "blue", number: "04" },
  { icon: CalendarDays, title: "التقويم الهجري", desc: "أيامك ومناسباتك في مكان واحد", href: "#calendar", color: "rose", number: "05" },
  { icon: Heart, title: "المسبحة الإلكترونية", desc: "لحظات ذكر ترافق يومك", href: "#tasbih", color: "peach", number: "06" },
];
const prayers = [["Fajr", "الفجر", Sunrise], ["Dhuhr", "الظهر", Sunrise], ["Asr", "العصر", Clock3], ["Maghrib", "المغرب", Sunset], ["Isha", "العشاء", MoonStar]] as const;

type Timings = Record<string, string>;
function PrayerTimes() {
  const [timings, setTimings] = useState<Timings | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const locate = () => {
    if (!navigator.geolocation) { setStatus("الموقع الجغرافي غير متاح في متصفحك."); return; }
    setLoading(true); setStatus("");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const date = new Date();
        const day = `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
        const response = await fetch(`https://api.aladhan.com/v1/timings/${day}?latitude=${coords.latitude}&longitude=${coords.longitude}&method=3`);
        if (!response.ok) throw new Error("request failed");
        const data = await response.json();
        if (!data?.data?.timings) throw new Error("missing timings");
        setTimings(data.data.timings); setStatus("المواقيت حسب موقعك وطريقة رابطة العالم الإسلامي.");
      } catch { setStatus("تعذّر جلب المواقيت. تحقق من اتصالك وحاول مجددًا."); }
      finally { setLoading(false); }
    }, () => { setStatus("تعذّر الوصول إلى موقعك. اسمح بالوصول من إعدادات المتصفح وحاول مجددًا."); setLoading(false); }, { timeout: 12000 });
  };
  return <section id="prayer" className="prayer-section wrap">
    <div className="section-heading prayer-heading"><div><span className="eyebrow"><span/> صلاتي، راحتي</span><h2>الصلاة نور يومك <span>✦</span></h2><p>اجعل يومك أكثر بركة، وابقَ قريبًا من صلاتك.</p></div><button onClick={locate} disabled={loading} className="location-button"><LocateFixed size={17}/>{loading ? "جارٍ تحديد الموقع..." : timings ? "تحديث موقعي" : "تحديد موقعي"}<ChevronLeft size={16}/></button></div>
    <div className="prayer-panel">
      <div className="prayer-intro"><div className="prayer-icon"><MoonStar size={23}/></div><div><strong>مواقيت الصلاة اليوم</strong><p>{new Intl.DateTimeFormat("ar", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}</p></div></div>
      <div className="prayer-list">{prayers.map(([key, label, Icon]) => <div className="prayer-item" key={key}><Icon size={19}/><span>{label}</span><strong dir="ltr">{timings?.[key]?.slice(0, 5) || "--:--"}</strong></div>)}</div>
    </div>
    <p className="prayer-note" role="status">{status || "فعّل موقعك لعرض المواقيت. تُرسل إحداثياتك إلى خدمة AlAdhan لحسابها؛ وقد تختلف عن التوقيت المعتمد محليًا."}</p>
  </section>;
}

function Landing() {
  const [menu, setMenu] = useState(false);
  const today = formatH(gToH(getTodayG()));
  return <>
    <div className="top-note"><Sparkles size={13}/> مساحة هادئة لقلب مطمئن <span>✦</span> رفيقك في كل يوم</div>
    <header className="site-header"><div className="header-inner wrap">
      <a className="brand" href="#home" aria-label="سَكينة - الرئيسية"><span className="brand-mark"><MoonStar size={25}/></span><span><b>سَكينة</b><small>رفيقك إلى الطمأنينة</small></span></a>
      <nav className={menu ? "main-nav open" : "main-nav"} aria-label="القائمة الرئيسية">{links.map(([href, name]) => <a key={href} href={href} onClick={() => setMenu(false)}>{name}</a>)}</nav>
      <a className="header-cta" href="#tools">اكتشف الموقع <ArrowLeft size={16}/></a>
      <button className="menu-toggle" onClick={() => setMenu(!menu)} aria-label={menu ? "إغلاق القائمة" : "فتح القائمة"} aria-expanded={menu}>{menu ? <X/> : <Menu/>}</button>
    </div></header>
    <main id="home">
      <section className="hero wrap">
        <div className="hero-content"><div className="hero-badge"><span className="badge-dot"/> مساحتك الإيمانية كل يوم <Sparkles size={14}/></div>
          <h1>لأن قلبك يستحقّ<br/><em>لحظة سَكينة</em></h1>
          <p>في زحام الحياة، خذ نفسًا واطمئن. كل ما يقرّبك من الله، جمعناه لك في مكان واحد.</p>
          <div className="hero-actions"><a className="primary-button" href="#tools">ابدأ رحلتك <ArrowLeft size={18}/></a><a className="text-button" href="#prayer"><span><ArrowDown size={15}/></span> اكتشف المزيد</a></div>
          <div className="hero-trust"><div className="trust-symbol"><Check size={15}/></div><span>بسيط، مجاني، وقريب منك دائمًا</span><div className="trust-stars">✦ ✦ ✦</div></div>
        </div>
        <div className="hero-art"><img src="./hero-mosque.png" alt="مشهد ثلاثي الأبعاد لمسجد تحت هلال مضيء"/><div className="art-shade"/><div className="floating-date"><div className="floating-icon"><CalendarDays size={20}/></div><div><small>تاريخ اليوم الهجري</small><strong>{today}</strong></div></div><div className="art-caption"><span>✦</span> وَبِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ</div><span className="art-sparkle one">✧</span><span className="art-sparkle two">✦</span></div>
      </section>
      <div className="benefits wrap"><div><span>✧</span><strong>كل ما تحتاجه</strong><small>في مكان واحد</small></div><div><span>♡</span><strong>صُمّم لقلبك</strong><small>تجربة هادئة وبسيطة</small></div><div><span>☾</span><strong>رفيق يومك</strong><small>في كل وقت ومكان</small></div><div className="benefits-verse">﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾<small>سورة الرعد · ٢٨</small></div></div>
      <section id="tools" className="tools-section wrap"><div className="section-heading"><div><span className="eyebrow"><span/> صُمّمت لتكون أقرب إليك</span><h2>كل ما تحتاجه، <span>في مكان واحد</span></h2><p>أدوات بسيطة ترافقك في عبادتك وتفاصيل يومك.</p></div><span className="heading-ornament">✳</span></div>
        <div className="tool-grid">{tools.map(({icon: Icon, title, desc, href, color, number}) => <a href={href} className="tool-card" key={title}><div className={`tool-icon ${color}`}><Icon size={25} strokeWidth={1.6}/></div><span className="tool-number">{number}</span><h3>{title}</h3><p>{desc}</p><span className="tool-link">استكشف الآن <ArrowLeft size={15}/></span></a>)}</div>
      </section>
      <PrayerTimes/>
      <div className="quote-band wrap"><span className="quote-star">✺</span><div><span>رسالة لقلبك</span><p>«وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ»</p><small>سورة الحديد · ٤</small></div><a href="#quran">تصفّح القرآن الكريم <ArrowLeft size={16}/></a></div>
      <div className="existing-tools"><QuranSection/><AdhkarSection/><TasbihSection/><QiblaSection/><CalendarSection/><EventsSection/><Hero/><MonthsSection/><FaqSection/></div>
    </main>
    <footer className="landing-footer"><div className="wrap footer-inner"><div><a className="brand footer-brand" href="#home"><span className="brand-mark"><MoonStar size={25}/></span><span><b>سَكينة</b><small>رفيقك إلى الطمأنينة</small></span></a><p>مساحة صُنعت لتكون أقرب إلى الله، وأقرب إلى قلبك.</p></div><div><strong>اكتشف سَكينة</strong><a href="#quran">القرآن الكريم</a><a href="#adhkar">الأذكار اليومية</a><a href="#calendar">التقويم الهجري</a></div><div><strong>أدوات يومية</strong><a href="#prayer">مواقيت الصلاة</a><a href="#tasbih">المسبحة الإلكترونية</a><a href="#qibla">اتجاه القبلة</a></div></div><div className="wrap footer-bottom"><span>صُنع بكل حب ليكون رفيقًا ليومك ♡</span><span>سَكينة · مساحة للطمأنينة</span></div></footer>
  </>;
}
export default function App() { return <Landing/>; }
