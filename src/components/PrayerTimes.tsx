import { useEffect, useMemo, useState } from "react";
import { ArrowUpLeft, ArrowUpRight, Clock3, LocateFixed, MapPin, Sunrise } from "lucide-react";
import { localDateKey } from "../lib/dates";
import { useLocale } from "../i18n";

interface PrayerTimesProps { now: Date }
interface Coordinates { latitude: number; longitude: number }
interface TimingsResponse {
  code: number;
  data?: { timings?: Record<string, string>; meta?: { timezone?: string } };
}

const PRAYERS = [
  { key: "Fajr", nameKey: "prayerFajr", subKey: "prayerFajrSub", Icon: Sunrise },
  { key: "Dhuhr", nameKey: "prayerDhuhr", subKey: "prayerDhuhrSub", Icon: Clock3 },
  { key: "Asr", nameKey: "prayerAsr", subKey: "prayerAsrSub", Icon: Clock3 },
  { key: "Maghrib", nameKey: "prayerMaghrib", subKey: "prayerMaghribSub", Icon: Sunrise },
  { key: "Isha", nameKey: "prayerIsha", subKey: "prayerIshaSub", Icon: Clock3 },
] as const;

function apiDate(dateKey: string): string {
  const [year, month, day] = dateKey.split("-");
  return `${day}-${month}-${year}`;
}

function minuteOfDay(value: string | undefined): number | null {
  const match = value?.match(/(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function displayTime(value: string | undefined, locale: "ar" | "fr"): string {
  const match = value?.match(/(\d{1,2}):(\d{2})/);
  if (!match) return "—";
  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return new Intl.DateTimeFormat(locale === "ar" ? "ar" : "fr-FR", { hour: "numeric", minute: "2-digit" }).format(date);
}

export default function PrayerTimes({ now }: PrayerTimesProps) {
  const { locale, t } = useLocale();
  const Arrow = locale === "ar" ? ArrowUpLeft : ArrowUpRight;
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [timezone, setTimezone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const dateKey = localDateKey(now);

  useEffect(() => {
    if (!coordinates) return;
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          latitude: String(coordinates.latitude),
          longitude: String(coordinates.longitude),
          method: "4",
        });
        const response = await fetch(`https://api.aladhan.com/v1/timings/${apiDate(dateKey)}?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error(t("prayerLocationServiceError"));
        const payload = await response.json() as TimingsResponse;
        if (payload.code !== 200 || !payload.data?.timings) throw new Error(t("prayerInvalidResponse"));
        setTimings(payload.data.timings);
        setTimezone(payload.data.meta?.timezone ?? "");
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : t("prayerGenericError"));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [coordinates, dateKey, t]);

  const nextPrayer = useMemo(() => {
    if (!timings) return null;
    const currentMinute = now.getHours() * 60 + now.getMinutes();
    const upcoming = PRAYERS.find((prayer) => {
      const minute = minuteOfDay(timings[prayer.key]);
      return minute !== null && minute > currentMinute;
    });
    return upcoming ? { key: upcoming.key, tomorrow: false } : { key: "Fajr", tomorrow: true };
  }, [now, timings]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError(t("prayerNoGeolocation"));
      return;
    }
    setError("");
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({ latitude: coords.latitude, longitude: coords.longitude });
      },
      (reason) => {
        setLoading(false);
        setError(reason.code === reason.PERMISSION_DENIED ? t("prayerPermissionDenied") : t("prayerLocationFailed"));
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 10 * 60 * 1000 },
    );
  };

  return (
    <section id="prayers" className="section-shell prayer-section">
      <div className="prayer-panel">
        <div className="prayer-intro">
          <div className="section-eyebrow"><span className="eyebrow-line" /><span>{t("prayerEyebrow")}</span></div>
          <h2>{t("prayerTitle")}</h2>
          <p>{t("prayerDescription")}</p>
          {timezone && <span className="location-label"><MapPin size={13} /> {timezone}</span>}
        </div>

        <div className="prayer-content">
          {!timings ? (
            <div className="prayer-empty">
              <span className="prayer-empty-icon"><LocateFixed size={23} /></span>
              <div>
                <strong>{loading ? t("gettingLocation") : t("showPrayerTimes")}</strong>
                <p>{error || t("prayerLocationNote")}</p>
              </div>
              <button className="button button-primary button-small" type="button" onClick={requestLocation} disabled={loading}>
                {loading ? t("wait") : t("findMyLocation")}<Arrow size={15} />
              </button>
            </div>
          ) : (
            <>
              <div className="prayer-times-grid">
                {PRAYERS.map(({ key, nameKey, subKey, Icon }) => {
                  const isNext = key === nextPrayer?.key;
                  return (
                    <div className={`prayer-time ${isNext ? "prayer-time-next" : ""}`} key={key}>
                      <span className="prayer-time-icon"><Icon size={17} strokeWidth={1.8} /></span>
                      <span className="prayer-time-name">{t(nameKey)}{isNext && <i>{nextPrayer?.tomorrow ? t("tomorrowFajr") : t("nextPrayer")}</i>}</span>
                      <strong>{displayTime(timings[key], locale)}</strong>
                      <small>{t(subKey)}</small>
                    </div>
                  );
                })}
              </div>
              <div className="prayer-footnote">
                <span><MapPin size={13} /> {t("calculatedFor")} · {t("umAlQura")}</span>
                <button type="button" onClick={requestLocation} disabled={loading}>{loading ? t("updating") : t("updateLocation")}</button>
              </div>
              {error && <p className="inline-error" role="status">{error}</p>}
            </>
          )}
        </div>
      </div>
      <p className="privacy-note">{t("prayerPrivacy")}</p>
    </section>
  );
}
