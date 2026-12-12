import { useEffect, useMemo, useRef, useState } from "react";
import { BASMALA, SURAHS, arNum, audioUrl, fetchSurah, stripBasmala, type Ayah } from "../lib/quran";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

const FILTERS = ["الكل", "مكية", "مدنية"] as const;

function StarBadge({ n }: { n: number }) {
  return (
    <span className="relative h-10 w-10 shrink-0">
      <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full text-gold-500/70" aria-hidden="true">
        <path
          d="M20 2l4.2 9.6L34 8.4l-3.2 9.8L40 20l-9.8 4.2 3.2 9.6-9.6-3.2L20 40l-4.2-9.6-9.6 3.2 3.2-9.6L0 20l9.8-4.2L6.6 8.4l9.6 3.2z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <span className="tabular absolute inset-0 flex items-center justify-center text-xs font-bold text-gold-600">
        {arNum(n)}
      </span>
    </span>
  );
}

function SurahModal({ n, onClose }: { n: number; onClose: () => void }) {
  const surah = SURAHS[n - 1];
  const [ayahs, setAyahs] = useState<Ayah[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [playingIdx, setPlayingIdx] = useState(-1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayahsRef = useRef<Ayah[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const cache = useRef<Map<number, Ayah[]>>(new Map());

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      let list = cache.current.get(n);
      if (!list) {
        list = await fetchSurah(n);
        cache.current.set(n, list);
      }
      ayahsRef.current = list;
      setAyahs(list);
    } catch {
      setError("تعذّر تحميل السورة — تحقق من اتصالك بالإنترنت ثم أعد المحاولة.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      audioRef.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (playingIdx < 0 || !bodyRef.current) return;
    bodyRef.current
      .querySelector(`[data-idx="${playingIdx}"]`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [playingIdx]);

  const playAyah = (idx: number) => {
    const list = ayahsRef.current;
    if (!audioRef.current) audioRef.current = new Audio();
    const a = audioRef.current;
    if (idx < 0 || idx >= list.length) {
      a.pause();
      setPlayingIdx(-1);
      return;
    }
    a.src = audioUrl(list[idx].number);
    a.onended = () => playAyah(idx + 1);
    a.onerror = () => setPlayingIdx(-1);
    a.play()
      .then(() => setPlayingIdx(idx))
      .catch(() => setPlayingIdx(-1));
  };

  const stop = () => {
    audioRef.current?.pause();
    setPlayingIdx(-1);
  };

  const showSeparateBasmala = n !== 1 && n !== 9;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-night-950/70 backdrop-blur-sm" onClick={onClose} />
      <div className="panel relative flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-lg">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-400/80 to-transparent" />

        {/* رأس النافذة */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-500/20 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <StarBadge n={n} />
            <div>
              <h3 className="font-display text-xl leading-none text-ivory-50 sm:text-2xl">سورة {surah.name}</h3>
              <p className="mt-1 text-[11px] text-sage-400">
                {surah.type} · {arNum(surah.ayahs)} آية · التلاوة: مشاري راشد العفاسي
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {ayahs && (
              <button
                onClick={() => (playingIdx >= 0 ? stop() : playAyah(0))}
                className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold transition-all ${
                  playingIdx >= 0
                    ? "bg-clay-400/15 text-clay-400 hover:bg-clay-400/25"
                    : "bg-gold-500 text-night-950 shadow hover:bg-gold-400"
                }`}
              >
                {playingIdx >= 0 ? (
                  <>
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                    إيقاف
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
                    تشغيل السورة
                  </>
                )}
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="إغلاق"
              className="rounded-md border border-gold-500/35 p-2 text-sage-400 transition-colors hover:border-gold-500/70 hover:text-gold-600"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {/* المحتوى */}
        <div ref={bodyRef} className="overflow-y-auto px-4 py-5 sm:px-8 sm:py-7">
          {loading && (
            <div className="flex flex-col items-center gap-3 py-16 text-sage-400">
              <span className="h-10 w-10 animate-spin rounded-full border-2 border-gold-500/25 border-t-gold-500" />
              <span className="text-sm">جارِ تحميل السورة…</span>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <p className="max-w-sm text-sm leading-relaxed text-clay-400">{error}</p>
              <button onClick={load} className="rounded-md border border-gold-500/45 bg-gold-500/12 px-5 py-2 text-sm font-bold text-gold-600 transition-colors hover:bg-gold-500/22">
                إعادة المحاولة
              </button>
            </div>
          )}

          {ayahs && (
            <>
              {showSeparateBasmala && (
                <p className="mb-8 text-center font-display text-2xl leading-relaxed text-gold-600">{BASMALA}</p>
              )}
              <div className="space-y-1">
                {ayahs.map((a, i) => {
                  const text = showSeparateBasmala && a.numberInSurah === 1 ? stripBasmala(a.text) : a.text;
                  const isPlaying = playingIdx === i;
                  return (
                    <span
                      key={a.number}
                      data-idx={i}
                      className={`inline rounded-md px-1 py-0.5 transition-colors duration-300 ${
                        isPlaying ? "bg-gold-500/25" : "hover:bg-gold-500/10"
                      }`}
                    >
                      <span className="text-lg leading-[2.4] text-ivory-50 sm:text-xl sm:leading-[2.5]">{text}</span>
                      <button
                        onClick={() => (isPlaying ? stop() : playAyah(i))}
                        title={isPlaying ? "إيقاف" : "استماع لهذه الآية"}
                        aria-label={isPlaying ? "إيقاف" : "استماع لهذه الآية"}
                        className={`mx-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border align-middle transition-all ${
                          isPlaying
                            ? "border-gold-500 bg-gold-500 text-night-950 shadow-[0_0_14px_rgba(172,127,38,0.6)]"
                            : "border-gold-500/45 text-gold-600 hover:border-gold-500 hover:bg-gold-500/15"
                        }`}
                      >
                        {isPlaying ? (
                          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                        ) : (
                          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
                        )}
                      </button>
                      <span className={`mx-1 inline-block align-middle font-display text-base ${isPlaying ? "text-gold-600" : "text-gold-500/80"}`}>
                        ﴿{arNum(a.numberInSurah)}﴾
                      </span>{" "}
                    </span>
                  );
                })}
              </div>
              <p className="mt-10 border-t border-gold-500/15 pt-4 text-center text-xs text-sage-500">
                النص برواية حفص عن عاصم (مصحف المدينة) · اضغط على ▶ للاستماع لأي آية
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuranSection() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("الكل");
  const [openSurah, setOpenSurah] = useState<number | null>(null);

  const list = useMemo(() => {
    const q = query.trim();
    return SURAHS.filter(
      (s) =>
        (filter === "الكل" || s.type === filter) &&
        (q === "" || s.name.includes(q) || String(s.n) === q || arNum(s.n).includes(q))
    );
  }, [query, filter]);

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <SectionHead
        id="quran"
        kicker="القرآن الكريم"
        title="اقرأ واستمع لكتاب الله"
        desc="المصحف كاملًا — 114 سورة بخط المصحف (برواية حفص)، مع تلاوة صوتية متتابعة بصوت الشيخ مشاري راشد العفاسي."
      />

      <Reveal>
        <div className="panel rounded-lg p-4 sm:p-6">
          {/* البحث والتصفية */}
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <label className="relative min-w-0 flex-1 basis-52">
              <svg viewBox="0 0 24 24" className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage-500" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن سورة بالاسم أو الرقم…"
                className="w-full rounded-md border border-gold-500/25 bg-night-800 py-2.5 pe-3 ps-9 text-sm text-ivory-50 shadow-sm outline-none transition-colors placeholder:text-sage-500 focus:border-gold-500/70"
              />
            </label>
            <div className="flex gap-1 rounded-md bg-night-900 p-1 shadow-inner">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    filter === f ? "bg-gold-500 text-night-950" : "text-sage-300 hover:text-gold-200"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* شبكة السور */}
          {list.length === 0 ? (
            <p className="py-12 text-center text-sm text-sage-400">لا توجد سورة مطابقة لبحثك.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {list.map((s, i) => (
                <Reveal key={s.n} delay={(i % 4) * 40}>
                  <button
                    onClick={() => setOpenSurah(s.n)}
                    className="group flex w-full items-center gap-3 rounded-md border border-gold-500/15 bg-night-800/90 p-3 text-start shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-500/55 hover:shadow-[0_14px_30px_-16px_rgba(172,127,38,0.5)]"
                  >
                    <StarBadge n={s.n} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-lg leading-tight text-ivory-50 transition-colors group-hover:text-gold-600">
                        {s.name}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-sage-400">
                        {s.type} · {arNum(s.ayahs)} آية
                      </span>
                    </span>
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-sage-500 opacity-0 transition-all group-hover:translate-x-[-3px] group-hover:text-gold-500 group-hover:opacity-100" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </Reveal>

      {openSurah !== null && <SurahModal n={openSurah} onClose={() => setOpenSurah(null)} />}
    </section>
  );
}
