import { useEffect, useState } from "react";
import { formatG, formatH, gToH, getTodayG } from "../lib/hijri";

export default function TopBar() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const todayG = getTodayG();
  const todayH = gToH(todayG);
  const time = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="border-b border-gold-500/15 bg-night-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 text-xs sm:text-[13px]">
        <p className="flex min-w-0 items-center gap-2 text-sage-300">
          <span className="hidden shrink-0 font-medium text-gold-300 sm:inline">اليوم:</span>
          <span className="truncate">
            {formatH(todayH)} <span className="text-sage-500">·</span>{" "}
            <span className="text-sage-200">{formatG(todayG)}</span>
          </span>
        </p>
        <p className="flex shrink-0 items-center gap-2 text-sage-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-300 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-400" />
          </span>
          <span className="tabular text-cream-100" dir="ltr">
            {time}
          </span>
          <span className="hidden text-sage-500 sm:inline">بتوقيت جهازك</span>
        </p>
      </div>
    </div>
  );
}
