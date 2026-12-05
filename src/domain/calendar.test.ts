import { describe, expect, it } from "vitest";
import { addMonths, currentMonthKey, daysInMonth, getWeekSlots, khamoshDate, trackingMonthKey } from "./calendar";

describe("mahine ke din", () => {
  it("31, 30 aur 28 din wale mahine", () => {
    expect(daysInMonth(2027, 1)).toBe(31);
    expect(daysInMonth(2027, 4)).toBe(30);
    expect(daysInMonth(2027, 2)).toBe(28);
  });

  it("leap year ka February 29 din ka hai", () => {
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28); // 100 se baante wale saal leap nahi hote
    expect(daysInMonth(2000, 2)).toBe(29);
  });
});

describe("saal badalna", () => {
  it("December ke baad January aur agla saal", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
    expect(addMonths("2026-11", 14)).toBe("2028-01");
  });

  it("mahine ki key local tareekh se banti hai", () => {
    expect(currentMonthKey(new Date(2027, 0, 31, 23, 59))).toBe("2027-01");
    expect(currentMonthKey(new Date(2027, 1, 1, 0, 0))).toBe("2027-02");
  });
});

describe("hafte ke slot (Shanivar se shuru)", () => {
  it("December 2026 mein 4 Shanivar, 4 slot", () => {
    const slots = getWeekSlots("2026-12");
    expect(slots.map((s) => [s.start, s.end])).toEqual([
      ["2026-12-05", "2026-12-11"],
      ["2026-12-12", "2026-12-18"],
      ["2026-12-19", "2026-12-25"],
      ["2026-12-26", "2026-12-31"],
    ]);
  });

  it("January 2027 mein 5 Shanivar, 5 slot, aakhri slot 31 par kata hua", () => {
    const slots = getWeekSlots("2027-01");
    expect(slots).toHaveLength(5);
    expect(slots[4]).toEqual({ number: 5, start: "2027-01-30", end: "2027-01-31" });
  });

  it("February 2027 mein 4 slot, aakhri 27 se 28", () => {
    const slots = getWeekSlots("2027-02");
    expect(slots).toHaveLength(4);
    expect(slots[3]).toEqual({ number: 4, start: "2027-02-27", end: "2027-02-28" });
  });

  it("leap year February 2028 ka aakhri din 29 hai", () => {
    const slots = getWeekSlots("2028-02");
    expect(slots[slots.length - 1].end).toBe("2028-02-29");
  });

  it("koi bhi hafta do mahino mein nahi baantta aur kam se kam 4 slot hote hain", () => {
    let key = "2026-01";
    for (let i = 0; i < 132; i++) {
      const slots = getWeekSlots(key);
      expect(slots.length === 4 || slots.length === 5).toBe(true);
      slots.forEach((s) => expect(s.start.slice(0, 7) === key && s.end.slice(0, 7) === key).toBe(true));
      key = addMonths(key, 1);
    }
  });
});

describe("Khamosh Shahzada", () => {
  it("mahine ki 1 tareekh", () => {
    expect(khamoshDate("2027-01")).toBe("2027-01-01");
  });
});

describe("shuruaat ka mahina", () => {
  it("shuruaat se pehle January 2027 hi dikhta hai", () => {
    expect(trackingMonthKey("2027-01", new Date(2026, 11, 3))).toBe("2027-01");
  });

  it("shuruaat ke baad asli mahina dikhta hai", () => {
    expect(trackingMonthKey("2027-01", new Date(2027, 0, 1))).toBe("2027-01");
    expect(trackingMonthKey("2027-01", new Date(2027, 2, 15))).toBe("2027-03");
  });
});
