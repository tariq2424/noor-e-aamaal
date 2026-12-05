import { describe, expect, it } from "vitest";
import { getWeekSlots, trackingMonthKey } from "./calendar";
import { membersForMonth, monthKeysNewestFirst, monthSummary } from "./history";
import { emptyRecord, toggled } from "./tracker";
import type { Member } from "./types";

const mk = (id: string, joinedMonth: string, active = true): Member => ({
  id, name: id, notes: "", active, joinedMonth, createdAt: 0,
});

describe("mahine badalna (rollover)", () => {
  it("shuruaat se pehle ka mahina nahi dikhta (December 2026 nahi)", () => {
    expect(trackingMonthKey("2027-01", new Date(2026, 11, 20))).toBe("2027-01");
  });

  it("1 February ko naya mahina aata hai", () => {
    expect(trackingMonthKey("2027-01", new Date(2027, 0, 31, 23, 59))).toBe("2027-01");
    expect(trackingMonthKey("2027-01", new Date(2027, 1, 1, 0, 0))).toBe("2027-02");
  });

  it("mahino ki list naya pehle, saal badalne par bhi sahi", () => {
    expect(monthKeysNewestFirst("2027-01", "2027-03")).toEqual(["2027-03", "2027-02", "2027-01"]);
    expect(monthKeysNewestFirst("2027-11", "2028-02")).toEqual(["2028-02", "2028-01", "2027-12", "2027-11"]);
    expect(monthKeysNewestFirst("2027-01", "2027-01")).toEqual(["2027-01"]);
  });
});

describe("kis mahine mein kaun dikhega", () => {
  const slots = getWeekSlots("2027-01");

  it("naya member purane mahine mein nahi dikhta", () => {
    const list = membersForMonth([mk("a", "2027-01"), mk("b", "2027-03")], [], "2027-02", "2027-03", slots);
    expect(list.map((m) => m.id)).toEqual(["a"]);
  });

  it("aaj ke mahine mein sirf active, purane mein inactive bhi agar record ho", () => {
    const rec = toggled(emptyRecord("2027-01", "x"), "khamosh");
    const members = [mk("a", "2027-01"), mk("x", "2027-01", false), mk("y", "2027-01", false)];
    expect(membersForMonth(members, [rec], "2027-01", "2027-03", slots).map((m) => m.id)).toEqual(["a", "x"]);
    expect(membersForMonth(members, [rec], "2027-03", "2027-03", slots).map((m) => m.id)).toEqual(["a"]);
  });
});

describe("mahine ka saar", () => {
  it("ginti aur percent sahi", () => {
    const slots = getWeekSlots("2027-01"); // 5 hafte, har member ke 12 kaam
    const a = mk("a", "2027-01");
    const b = mk("b", "2027-01");
    let r = emptyRecord("2027-01", "a");
    r = toggled(r, "khamosh");
    r = toggled(r, "muzakra", 1);
    r = toggled(r, "muzakra", 2);
    const s = monthSummary([a, b], [r], slots);
    expect(s.members).toBe(2);
    expect(s.done).toBe(3);
    expect(s.of).toBe(24);
    expect(s.percent).toBe(13);
    expect(s.muzakra).toEqual({ done: 2, of: 10 });
    expect(s.khamosh).toEqual({ done: 1, of: 2 });
  });

  it("koi member na ho to 0 percent", () => {
    expect(monthSummary([], [], getWeekSlots("2027-02")).percent).toBe(0);
  });
});
