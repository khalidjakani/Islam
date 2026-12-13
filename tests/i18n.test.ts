import { describe, expect, it } from "vitest";
import { ADHKAR } from "../src/data/adhkar";
import { ADHKAR_FRENCH } from "../src/data/adhkarFrench";
import { translate } from "../src/i18n";
import { formatHijriDate } from "../src/lib/dates";

describe("localisation", () => {
  it("keeps Arabic available and interpolates French interface text", () => {
    expect(translate("ar", "adhkarTitle")).toBe("أذكارك، في وقتها");
    expect(translate("fr", "resetProgress", { percent: 42 })).toBe("42 % de cette rubrique terminée");
  });

  it("provides a French meaning for every displayed dhikr without replacing Arabic", () => {
    const itemIds = ADHKAR.flatMap((category) => category.items.map((item) => item.id)).sort();
    expect(Object.keys(ADHKAR_FRENCH).sort()).toEqual(itemIds);
    expect(Object.values(ADHKAR_FRENCH).every((meaning) => meaning.trim().length > 0)).toBe(true);
    expect(translate("fr", "tasbihVerse")).toBe("ألا بذكر الله تطمئن القلوب");
  });

  it("formats the Hijri date with a French calendar locale", () => {
    expect(formatHijriDate(new Date(2026, 0, 1), "fr")).toMatch(/H$/);
  });
});
