// Tracker ka hisaab (bina database ke, sirf function). Isliye aasaani se test ho jaata hai.

import type { Activity, MonthKey, MonthRecord, WeekSlot, WeeklyActivity } from "./types";

export const WEEKLY: WeeklyActivity[] = ["muzakra", "risala"];
export const ACTIVITIES: Activity[] = ["khamosh", "muzakra", "risala", "nekAmal"];

export const recordId = (monthKey: MonthKey, memberId: string) => `${monthKey}|${memberId}`;

export function emptyRecord(monthKey: MonthKey, memberId: string): MonthRecord {
  return { id: recordId(monthKey, memberId), monthKey, memberId, khamosh: false, nekAmal: false, muzakra: [], risala: [] };
}

export const isWeekly = (a: Activity): a is WeeklyActivity => a === "muzakra" || a === "risala";

// Is activity ka (is hafte ka) kaam ho gaya? Monthly activity mein week ki zaroorat nahi.
export function isDone(rec: MonthRecord | undefined, activity: Activity, week = 0): boolean {
  if (!rec) return false;
  if (activity === "khamosh") return rec.khamosh;
  if (activity === "nekAmal") return rec.nekAmal;
  return rec[activity].includes(week);
}

// Ek jagah par tap: ho gaya <-> baaki. Purana record chhedte nahi, naya wapas dete hain.
export function toggled(rec: MonthRecord, activity: Activity, week = 0): MonthRecord {
  if (activity === "khamosh") return { ...rec, khamosh: !rec.khamosh };
  if (activity === "nekAmal") return { ...rec, nekAmal: !rec.nekAmal };
  const list = rec[activity];
  const next = list.includes(week) ? list.filter((w) => w !== week) : [...list, week].sort((a, b) => a - b);
  return { ...rec, [activity]: next };
}

export interface Counts {
  khamosh: number; // 0 ya 1
  nekAmal: number; // 0 ya 1
  muzakra: number; // kitne hafte
  risala: number;
}

// Ginti: sirf is mahine ke hafton (1..slots.length) ke number ginte hain.
export function countsOf(rec: MonthRecord | undefined, slots: WeekSlot[]): Counts {
  const inMonth = (list: number[]) => list.filter((w) => w >= 1 && w <= slots.length).length;
  return {
    khamosh: rec?.khamosh ? 1 : 0,
    nekAmal: rec?.nekAmal ? 1 : 0,
    muzakra: rec ? inMonth(rec.muzakra) : 0,
    risala: rec ? inMonth(rec.risala) : 0,
  };
}

// Kul ginti: ek member ke kitne kaam hue, aur kitne hone the.
export function memberTotal(rec: MonthRecord | undefined, slots: WeekSlot[]): { done: number; of: number } {
  const c = countsOf(rec, slots);
  return { done: c.khamosh + c.nekAmal + c.muzakra + c.risala, of: 2 + 2 * slots.length };
}

// Ek activity (ek hafte ya poore mahine) mein kitne members ne kiya.
export function doneByMembers(records: Map<string, MonthRecord>, memberIds: string[], activity: Activity, week = 0): number {
  return memberIds.filter((id) => isDone(records.get(id), activity, week)).length;
}
