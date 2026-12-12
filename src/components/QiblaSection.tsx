import { useEffect, useMemo, useState } from "react";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";

const KAABA = { lat: 21.422487, lng: 39.826206 };

function qiblaBearing(lat: number, lng: number): number {
  const φ1 = (lat * Math.PI) / 180;
  const φ2 = (KAABA.lat * Math.PI) / 180;
  const Δλ = ((KAABA.lng - lng) * Math.PI) / 180;
  const θ = Math.atan2(Math.sin(Δλ), Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(Δλ));
  return ((θ * 180) / Math.PI + 360) % 360;
}

function distanceKm(lat: number, lng: number): number {
  const R = 6371;
  const φ1 = (lat * Math.PI) / 180;
  const φ2 = (KAABA.lat * Math.PI) / 180;
  const Δφ = ((KAABA.lat - lat) * Math.PI) / 180;
  const Δλ = ((KAABA.lng - lng) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const CARDINALS = (b: number) => {
  const dirs = ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي", "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"];
  return dirs[Math.round(b / 45) % 8];
};

export default function QiblaSection() {
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "locating" | "ready" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [heading, setHeading] = useState<number | null>(null);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [needsPermission, setNeedsPermission] = useState(false);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setErrMsg("متصفحك لا يدعم تحديد الموقع — أدخل الإحداثيات يدويًا في الأسفل.");
      return;
    }
    setStatus("locating");
    setErrMsg("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setStatus("ready");
      },
      (err) => {
        setStatus("error");
        setErrMsg(
          err.code === err.PERMISSION_DENIED
            ? "تم رفض الإذن بالموقع — اسمح للمتصفح بالوصول لموقعك أو أدخل الإحداثيات يدويًا."
            : "تعذّر تحديد موقعك — تحقق من تفعيل GPS أو أدخل الإحداثيات يدويًا."
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const applyManual = () => {
    const la = parseFloat(manualLat);
    const lo = parseFloat(manualLng);
    if (isNaN(la) || isNaN(lo) || la < -90 || la > 90 || lo < -180 || lo > 180) {
      setStatus("error");
      setErrMsg("أدخل إحداثيات صحيحة (خط العرض بين -90 و90 وخط الطول بين -180 و180).");
      return;
    }
    setLat(la);
    setLng(lo);
    setStatus("ready");
    setErrMsg("");
  };

  // حساس اتجاه الجهاز
  useEffect(() => {
    if (lat === null) return;
    const onOri = (e: Event) => {
      const ev = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof ev.webkitCompassHeading === "number" && !isNaN(ev.webkitCompassHeading)) {
        setHeading(ev.webkitCompassHeading);
      } else if (ev.absolute && ev.alpha != null) {
        setHeading((360 - ev.alpha) % 360);
      }
    };
    window.addEventListener("deviceorientationabsolute", onOri as EventListener, true);
    window.addEventListener("deviceorientation", onOri as EventListener, true);
    return () => {
      window.removeEventListener("deviceorientationabsolute", onOri as EventListener, true);
      window.removeEventListener("deviceorientation", onOri as EventListener, true);
    };
  }, [lat === null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DOE.requestPermission === "function") setNeedsPermission(true);
  }, []);

  const enableCompass = async () => {
    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DOE.requestPermission === "function") {
      try {
        const r = await DOE.requestPermission();
        if (r === "granted") setNeedsPermission(false);
      } catch {
        /* رفض المستخدم */
      }
    } else {
      setNeedsPermission(false);
    }
  };

  const bearing = useMemo(() => (lat != null && lng != null ? qiblaBearing(lat, lng) : null), [lat, lng]);
  const distance = useMemo(() => (lat != null && lng != null ? distanceKm(lat, lng) : null), [lat, lng]);

  const aligned =
    bearing != null && heading != null && Math.abs(((bearing - heading + 540) % 360) - 180) < 5;

  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <SectionHead
        id="qibla"
        kicker="اتجاه القبلة"
        title="بوصلة القبلة من موقعك"
        desc="حدّد موقعك لتعرف اتجاه الكعبة المشرفة بالدرجات، مع بوصلة حية تدور مع حركة جهازك نحو القبلة."
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* البوصلة */}
        <Reveal>
          <div className="panel relative overflow-hidden rounded-lg p-5 sm:p-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-400/70 to-transparent" />

            <div className="relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[340px]">
              <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-[0_18px_28px_rgba(13,42,32,0.35)]">
                {/* حلقات خارجية ثابتة */}
                <circle cx="100" cy="100" r="97" fill="#0d2a20" stroke="rgba(220,174,82,0.4)" />
                <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(220,174,82,0.16)" />
                {aligned && (
                  <circle cx="100" cy="100" r="97" fill="none" stroke="#dcae52" strokeWidth="2.5" className="animate-pulse" />
                )}

                {/* الوردة الدوّارة */}
                <g
                  style={{
                    transform: `rotate(${heading != null ? -heading : 0}deg)`,
                    transformOrigin: "100px 100px",
                    transition: "transform 0.35s linear",
                  }}
                >
                  {ticks.map((t) => (
                    <line
                      key={t}
                      x1="100"
                      y1="8"
                      x2="100"
                      y2={t % 45 === 0 ? 18 : t % 15 === 0 ? 14 : 11}
                      stroke={t % 45 === 0 ? "#dcae52" : "rgba(220,174,82,0.4)"}
                      strokeWidth={t % 45 === 0 ? 2 : 1}
                      transform={`rotate(${t} 100 100)`}
                    />
                  ))}
                  <text x="100" y="32" textAnchor="middle" fill="#f1dca4" fontSize="11" fontWeight="700">شمال</text>
                  <text x="100" y="178" textAnchor="middle" fill="#a9c0b0" fontSize="10">جنوب</text>
                  <text x="174" y="104" textAnchor="middle" fill="#a9c0b0" fontSize="10">شرق</text>
                  <text x="26" y="104" textAnchor="middle" fill="#a9c0b0" fontSize="10">غرب</text>

                  {/* سهم القبلة + الكعبة */}
                  {bearing != null && (
                    <g transform={`rotate(${bearing} 100 100)`}>
                      <line x1="100" y1="100" x2="100" y2="44" stroke="#dcae52" strokeWidth="3" strokeLinecap="round" opacity="0.95" />
                      <path d="M100 30l7 16h-14z" fill="#f1dca4" />
                      {/* أيقونة الكعبة */}
                      <g transform="translate(100 24)">
                        <rect x="-8" y="-8" width="16" height="16" rx="2" fill="#131313" stroke="#dcae52" strokeWidth="1.4" />
                        <line x1="-8" y1="-3" x2="8" y2="-3" stroke="#f1dca4" strokeWidth="2.2" />
                      </g>
                    </g>
                  )}
                </g>

                {/* المركز */}
                <circle cx="100" cy="100" r="7" fill="#dcae52" />
                <circle cx="100" cy="100" r="3" fill="#0d2a20" />
              </svg>
            </div>

            <p className="mt-4 text-center text-sm text-sage-400">
              {bearing == null ? (
                "حدّد موقعك لعرض اتجاه القبلة"
              ) : aligned ? (
                <span className="font-bold text-gold-600">أنت الآن باتجاه القبلة — استقبلها وصلِّ</span>
              ) : heading != null ? (
                <>أدر جهازك حتى يتطابق السهم الذهبي مع أعلى الشاشة</>
              ) : (
                <>
                  القبلة على بُعد <b className="tabular text-gold-600">{bearing.toFixed(1)}°</b> من الشمال —{" "}
                  {CARDINALS(bearing)}
                </>
              )}
            </p>
          </div>
        </Reveal>

        {/* التحكم والبيانات */}
        <Reveal delay={100}>
          <div className="space-y-4">
            <div className="panel rounded-lg p-5 sm:p-6">
              <h3 className="mb-4 font-display text-xl text-ivory-50">تحديد الموقع</h3>
              <button
                onClick={locate}
                disabled={status === "locating"}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-gold-500 px-5 py-3 text-sm font-bold text-night-950 shadow transition-all hover:-translate-y-0.5 hover:bg-gold-400 disabled:opacity-60"
              >
                {status === "locating" ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-night-950/30 border-t-night-950" />
                    جارِ تحديد موقعك…
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="7" />
                      <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
                      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
                    </svg>
                    تحديد موقعي تلقائيًا
                  </>
                )}
              </button>

              {needsPermission && status === "ready" && heading == null && (
                <button
                  onClick={enableCompass}
                  className="mt-3 w-full rounded-md border border-gold-500/45 bg-gold-500/12 px-4 py-2.5 text-xs font-bold text-gold-600 transition-colors hover:bg-gold-500/22"
                >
                  تفعيل البوصلة الحية (يتطلب إذنًا في iPhone)
                </button>
              )}

              {errMsg && (
                <p className="mt-3 rounded-md border border-clay-400/35 bg-clay-400/10 p-3 text-xs leading-relaxed text-clay-400">
                  {errMsg}
                </p>
              )}

              <div className="mt-5 border-t border-gold-500/15 pt-4">
                <p className="mb-2.5 text-xs font-semibold text-sage-400">أو أدخل الإحداثيات يدويًا:</p>
                <div className="flex flex-wrap items-end gap-2">
                  <label className="min-w-0 flex-1 basis-32">
                    <span className="mb-1 block text-[10px] text-sage-500">خط العرض</span>
                    <input
                      value={manualLat}
                      onChange={(e) => setManualLat(e.target.value)}
                      placeholder="مثال: 33.5138"
                      inputMode="decimal"
                      className="w-full rounded-md border border-gold-500/25 bg-night-800 px-3 py-2 text-sm text-ivory-50 shadow-sm outline-none placeholder:text-sage-500 focus:border-gold-500/70"
                    />
                  </label>
                  <label className="min-w-0 flex-1 basis-32">
                    <span className="mb-1 block text-[10px] text-sage-500">خط الطول</span>
                    <input
                      value={manualLng}
                      onChange={(e) => setManualLng(e.target.value)}
                      placeholder="مثال: 36.2765"
                      inputMode="decimal"
                      className="w-full rounded-md border border-gold-500/25 bg-night-800 px-3 py-2 text-sm text-ivory-50 shadow-sm outline-none placeholder:text-sage-500 focus:border-gold-500/70"
                    />
                  </label>
                  <button
                    onClick={applyManual}
                    className="rounded-md border border-gold-500/45 px-4 py-2 text-xs font-bold text-gold-600 transition-colors hover:bg-gold-500/12"
                  >
                    حساب
                  </button>
                </div>
              </div>
            </div>

            {/* بطاقات البيانات */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="panel rounded-lg p-3.5 text-center sm:p-4">
                <p className="text-[10px] font-semibold text-sage-400">زاوية القبلة</p>
                <p className="tabular mt-1 font-display text-lg text-gold-600 sm:text-2xl">
                  {bearing != null ? `${bearing.toFixed(1)}°` : "—"}
                </p>
              </div>
              <div className="panel rounded-lg p-3.5 text-center sm:p-4">
                <p className="text-[10px] font-semibold text-sage-400">البُعد عن مكة</p>
                <p className="tabular mt-1 font-display text-lg text-gold-600 sm:text-2xl">
                  {distance != null ? `${Math.round(distance).toLocaleString("en")} كم` : "—"}
                </p>
              </div>
              <div className="panel rounded-lg p-3.5 text-center sm:p-4">
                <p className="text-[10px] font-semibold text-sage-400">اتجاه جهازك</p>
                <p className="tabular mt-1 font-display text-lg text-gold-600 sm:text-2xl">
                  {heading != null ? `${Math.round(heading)}°` : "—"}
                </p>
              </div>
            </div>

            <p className="rounded-md border border-gold-500/20 bg-night-800/90 p-4 text-xs leading-relaxed text-sage-400 shadow-sm">
              <b className="text-ivory-50">ملاحظات:</b> البوصلة الحية تعمل على الجوال (Android وiPhone)
              عبر حساس الاتجاه؛ وعلى الحاسوب تُعرض الزاوية حسابيًا. ابتعد عن المعادن والمغناطيسات
              لدقة أفضل، وعلامة الكعبة على السهم تشير إلى جهة الحرم المكي الشريف.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
