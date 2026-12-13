import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Compass, LocateFixed, MapPin, Navigation, RotateCcw } from "lucide-react";
import { angularDifference, distanceToMakkahKm, isValidCoordinates, qiblaBearing } from "../lib/qibla";
import { useLocale } from "../i18n";
import SectionHeading from "./SectionHeading";

interface Coordinates { latitude: number; longitude: number }

type PermissionableOrientationConstructor = {
  requestPermission?: () => Promise<string>;
};

function cardinalDirection(bearing: number, directionName: (key: "dirNorth" | "dirNorthEast" | "dirEast" | "dirSouthEast" | "dirSouth" | "dirSouthWest" | "dirWest" | "dirNorthWest") => string): string {
  const directions = ["dirNorth", "dirNorthEast", "dirEast", "dirSouthEast", "dirSouth", "dirSouthWest", "dirWest", "dirNorthWest"] as const;
  return directionName(directions[Math.round(bearing / 45) % directions.length]);
}

export default function QiblaSection() {
  const { locale, t, formatNumber } = useLocale();
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [latitudeInput, setLatitudeInput] = useState("");
  const [longitudeInput, setLongitudeInput] = useState("");
  const [permissionNeeded, setPermissionNeeded] = useState(false);
  const [sensorAvailable, setSensorAvailable] = useState(true);

  useEffect(() => {
    const constructor = (window as unknown as { DeviceOrientationEvent?: PermissionableOrientationConstructor }).DeviceOrientationEvent;
    setSensorAvailable(Boolean(constructor));
    setPermissionNeeded(typeof constructor?.requestPermission === "function");
  }, []);

  useEffect(() => {
    if (!coordinates) return;
    const onOrientation = (event: Event) => {
      const value = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof value.webkitCompassHeading === "number" && Number.isFinite(value.webkitCompassHeading)) {
        setHeading(value.webkitCompassHeading);
      } else if (value.absolute && value.alpha !== null) {
        setHeading((360 - value.alpha) % 360);
      }
    };
    window.addEventListener("deviceorientation", onOrientation, true);
    window.addEventListener("deviceorientationabsolute", onOrientation, true);
    return () => {
      window.removeEventListener("deviceorientation", onOrientation, true);
      window.removeEventListener("deviceorientationabsolute", onOrientation, true);
    };
  }, [coordinates]);

  const bearing = useMemo(() => coordinates ? qiblaBearing(coordinates.latitude, coordinates.longitude) : null, [coordinates]);
  const distance = useMemo(() => coordinates ? distanceToMakkahKm(coordinates.latitude, coordinates.longitude) : null, [coordinates]);
  const aligned = bearing !== null && heading !== null && angularDifference(bearing, heading) < 6;

  const locate = () => {
    if (!navigator.geolocation) {
      setStatus(t("qiblaNoGeolocation"));
      return;
    }
    setLoading(true);
    setStatus("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({ latitude: coords.latitude, longitude: coords.longitude });
        setLatitudeInput(coords.latitude.toFixed(5));
        setLongitudeInput(coords.longitude.toFixed(5));
        setHeading(null);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        setStatus(error.code === error.PERMISSION_DENIED ? t("qiblaPermissionDenied") : t("qiblaLocationFailed"));
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 5 * 60 * 1000 },
    );
  };

  const applyManualCoordinates = () => {
    const latitude = Number(latitudeInput.trim().replace(",", "."));
    const longitude = Number(longitudeInput.trim().replace(",", "."));
    if (!latitudeInput.trim() || !longitudeInput.trim() || !isValidCoordinates(latitude, longitude)) {
      setStatus(t("coordinateValidation"));
      return;
    }
    setCoordinates({ latitude, longitude });
    setHeading(null);
    setStatus("");
  };

  const enableCompass = async () => {
    const constructor = (window as unknown as { DeviceOrientationEvent?: PermissionableOrientationConstructor }).DeviceOrientationEvent;
    if (typeof constructor?.requestPermission !== "function") {
      setPermissionNeeded(false);
      return;
    }
    try {
      const result = await constructor.requestPermission();
      setPermissionNeeded(result !== "granted");
      if (result !== "granted") setStatus(t("compassDenied"));
      else setStatus("");
    } catch {
      setStatus(t("compassEnableError"));
    }
  };

  const directionLabel = (key: Parameters<typeof t>[0]) => t(key);

  return (
    <section id="qibla" className="section-shell content-section qibla-section">
      <SectionHeading eyebrow={t("qiblaEyebrow")} title={t("qiblaTitle")} description={t("qiblaDescription")} icon={<Compass size={15} />} />

      <div className="qibla-panel">
        <div className="qibla-visual">
          <div className={`compass-face ${aligned ? "compass-aligned" : ""}`}>
            <div className="compass-orbit orbit-outer" /><div className="compass-orbit orbit-inner" />
            <div className="compass-rose" style={{ transform: `rotate(${heading === null ? 0 : -heading}deg)` }}>
              {Array.from({ length: 72 }, (_, index) => <span key={index} className={`compass-tick ${index % 9 === 0 ? "tick-major" : index % 3 === 0 ? "tick-medium" : ""}`} style={{ transform: `rotate(${index * 5}deg)` }} />)}
              <span className="compass-north">{t("dirNorth")}</span><span className="compass-east">{t("dirEast")}</span><span className="compass-south">{t("dirSouth")}</span><span className="compass-west">{t("dirWest")}</span>
              {bearing !== null && <div className="qibla-pointer" style={{ transform: `rotate(${bearing}deg)` }}><span className="pointer-head" /><span className="pointer-tail" /><span className="pointer-kaaba">✦</span></div>}
            </div>
            <div className="compass-hub"><span /></div>
            <div className="compass-glint" />
          </div>
          <div className="qibla-readout">
            {bearing === null ? <><span className="readout-label">{t("qiblaDirection")}</span><strong>{t("locateFirst")}</strong></> : aligned ? <><span className="readout-label">{t("wellDone")}</span><strong className="aligned-copy">{t("alignedWithQibla")}</strong></> : <><span className="readout-label">{t("fromNorth")}</span><strong>{new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(bearing)}° <small>{cardinalDirection(bearing, (key) => directionLabel(key))}</small></strong></>}
          </div>
          {heading !== null && <span className="device-heading"><Navigation size={13} /> {t("deviceHeading", { degrees: formatNumber(Math.round(heading)) })}</span>}
          {bearing !== null && distance !== null && <span className="distance-label"><MapPin size={13} /> {t("distanceToMakkah", { distance: formatNumber(Math.round(distance)) })}</span>}
        </div>

        <div className="qibla-controls">
          <span className="section-eyebrow"><span className="eyebrow-line" />{t("startHere")}</span>
          <h3>{t("locateTitle")}</h3>
          <p>{t("qiblaPrivacy")}</p>
          <button className="button button-primary location-button" type="button" disabled={loading} onClick={locate}>
            <LocateFixed size={18} /> {loading ? t("gettingLocation") : coordinates ? t("updateMyLocation") : t("useCurrentLocation")}
          </button>
          {permissionNeeded && coordinates && (
            <button className="compass-permission-button" type="button" onClick={enableCompass}>{t("enableCompass")}</button>
          )}
          {coordinates && !sensorAvailable && <p className="sensor-note">{t("compassUnavailable")}</p>}
          {status && <p className="inline-error" role="status"><AlertCircle size={15} />{status}</p>}

          <div className="coordinate-divider"><span />{t("coordinatesDivider")}<span /></div>
          <div className="coordinates-form">
            <label><span>{t("latitude")}</span><input inputMode="decimal" autoComplete="off" value={latitudeInput} onChange={(event) => setLatitudeInput(event.target.value)} placeholder={t("latitudePlaceholder")} /></label>
            <label><span>{t("longitude")}</span><input inputMode="decimal" autoComplete="off" value={longitudeInput} onChange={(event) => setLongitudeInput(event.target.value)} placeholder={t("longitudePlaceholder")} /></label>
            <button className="button button-secondary coordinate-submit" type="button" onClick={applyManualCoordinates}><Compass size={16} /> {t("calculateDirection")}</button>
          </div>
          {coordinates && <button className="clear-location" type="button" onClick={() => { setCoordinates(null); setHeading(null); setStatus(""); }}><RotateCcw size={13} /> {t("clearLocation")}</button>}
        </div>
      </div>
    </section>
  );
}
