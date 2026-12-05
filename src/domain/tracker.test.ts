import { describe, expect, it } from "vitest";
import { getWeekSlots } from "./calendar";
import { countsOf, doneByMembers, emptyRecord, isDone, memberTotal, toggled } from "./tracker";

const jan = getWeekSlots("2027-01"); // 5 hafte
const feb = getWeekSlots("2027-02"); // 4 hafte

describe("tracker", () => {
  it("khaali record mein kuch nahi hota", () => {
    const r = emptyRecord("2027-01", "a");
    expect(countsOf(r, jan)).toEqual({ khamosh: 0, nekAmal: 0, muzakra: 0, risala: 0 });
    expect(memberTotal(r, jan)).toEqual({ done: 0, of: 12 });
    expect(memberTotal(undefined, feb)).toEqual({ done: 0, of: 10 });
  });

  it("tap karne par ho gaya, dobara tap karne par wapas baaki", () => {
    let r = emptyRecord("2027-01", "a");
    r = toggled(r, "muzakra", 3);
    expect(isDone(r, "muzakra", 3)).toBe(true);
    expect(isDone(r, "muzakra", 2)).toBe(false);
    r = toggled(r, "muzakra", 3);
    expect(isDone(r, "muzakra", 3)).toBe(false);
  });

  it("purana record badalta nahi (naya wapas aata hai)", () => {
    const r = emptyRecord("2027-01", "a");
    const r2 = toggled(r, "khamosh");
    expect(r.khamosh).toBe(false);
    expect(r2.khamosh).toBe(true);
  });

  it("hafte sahi order mein rehte hain", () => {
    let r = emptyRecord("2027-01", "a");
    for (const w of [4, 1, 3]) r = toggled(r, "risala", w);
    expect(r.risala).toEqual([1, 3, 4]);
  });

  it("mahine se bahar ke hafte ginti mein nahi aate", () => {
    let r = emptyRecord("2027-02", "a");
    r = toggled(r, "muzakra", 4);
    r = toggled(r, "muzakra", 5); // February mein 5th hafta nahi hota
    expect(countsOf(r, feb).muzakra).toBe(1);
  });

  it("kul ginti sahi judti hai", () => {
    let r = emptyRecord("2027-01", "a");
    r = toggled(r, "khamosh");
    r = toggled(r, "nekAmal");
    for (const w of [1, 2, 3, 4, 5]) r = toggled(r, "muzakra", w);
    r = toggled(r, "risala", 2);
    expect(memberTotal(r, jan)).toEqual({ done: 8, of: 12 });
  });

  it("kitne members ne kiya", () => {
    const m = new Map([
      ["a", toggled(emptyRecord("2027-01", "a"), "muzakra", 1)],
      ["b", toggled(emptyRecord("2027-01", "b"), "muzakra", 1)],
    ]);
    expect(doneByMembers(m, ["a", "b", "c"], "muzakra", 1)).toBe(2);
    expect(doneByMembers(m, ["a", "b", "c"], "muzakra", 2)).toBe(0);
  });
});
