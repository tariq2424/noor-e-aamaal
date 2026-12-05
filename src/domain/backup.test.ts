import { describe, expect, it } from "vitest";
import { backupFileName, buildBackup, daysSince, parseBackup } from "./backup";
import type { Member, MonthRecord } from "./types";

const m: Member = { id: "a1", name: "फ़ातिमा", notes: "", active: true, joinedMonth: "2027-01", createdAt: 1 };
const r: MonthRecord = { id: "2027-01|a1", monthKey: "2027-01", memberId: "a1", khamosh: true, nekAmal: false, muzakra: [1, 3], risala: [2] };
const good = () => JSON.stringify(buildBackup([m], [r], new Date("2027-01-20T10:00:00Z")));

describe("backup", () => {
  it("banakar wapas padhne par wahi data milta hai (Hindi naam bhi)", () => {
    const res = parseBackup(good());
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.members).toEqual([m]);
      expect(res.data.records).toEqual([r]);
    }
  });
  it("khaali data bhi chalta hai", () => expect(parseBackup(JSON.stringify(buildBackup([], []))).ok).toBe(true));
  it("JSON nahi hai", () => expect(parseBackup("abc")).toEqual({ ok: false, reason: "notJson" }));
  it("kisi aur ki file", () => expect(parseBackup('{"app":"other"}')).toEqual({ ok: false, reason: "wrongFile" }));
  it("naye version ki file", () => expect(parseBackup('{"app":"noor-e-aamaal","format":99,"members":[],"records":[]}')).toEqual({ ok: false, reason: "newer" }));
  it("kharab record", () => {
    const bad = JSON.parse(good());
    bad.records[0].muzakra = [1, "x"];
    expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, reason: "damaged" });
  });
  it("record ka id mahine/member se mel na khaye", () => {
    const bad = JSON.parse(good());
    bad.records[0].id = "2027-02|a1";
    expect(parseBackup(JSON.stringify(bad)).ok).toBe(false);
  });
  it("do member ka ek hi id", () => {
    const bad = JSON.parse(good());
    bad.members.push({ ...m });
    expect(parseBackup(JSON.stringify(bad)).ok).toBe(false);
  });
  it("file ka naam", () => expect(backupFileName(new Date(2027, 0, 5))).toBe("Noor-e-Aamaal backup 2027-01-05.json"));
  it("kitne din ho gaye", () => {
    expect(daysSince(null)).toBeNull();
    expect(daysSince("2027-01-01T00:00:00Z", new Date("2027-01-11T12:00:00Z"))).toBe(10);
  });
});
