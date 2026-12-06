// tracker ka hisaab (pure functions, test aasaan)

import type { Activity, MonthKey, MonthRecord, WeekSlot, WeeklyActivity } from "./types";

export const WEEKLY: WeeklyActivity[] = ["muzakra", "risala"];
export const ACTIVITIES: Activity[] = ["khamosh", "muzakra", "risala", "nekAmal"];

export const recordId = (monthKey: MonthKey, memberId: string) => `${monthKey}|${memberId}`;

export function emptyRecord(monthKey: MonthKey, memberId: string): MonthRecord {
  return { id: recordId(monthKey, memberId), monthKey, memberId, khamosh: false, nekAmal: false, muzakra: [], risala: [] };
}

export const isWeekly = (a: Activity): a is WeeklyActivity => a === "muzakra" || a === "risala";

// ye kaam ho gaya? (monthly me week nahi lagta)
export function isDone(rec: MonthRecord | undefined, activity: Activity, week = 0): boolean {
  if (!rec) return false;
  if (activity === "khamosh") return rec.khamosh;
  if (activity === "nekAmal") return rec.nekAmal;
  return rec[activity].includes(week);
}

// tap: ho gaya <-> baaki, naya record wapas dete hain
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

// sirf is mahine ke hafte ginte hain
export function countsOf(rec: MonthRecord | undefined, slots: WeekSlot[]): Counts {
  const inMonth = (list: number[]) => list.filter((w) => w >= 1 && w <= slots.length).length;
  return {
    khamosh: rec?.khamosh ? 1 : 0,
    nekAmal: rec?.nekAmal ? 1 : 0,
    muzakra: rec ? inMonth(rec.muzakra) : 0,
    risala: rec ? inMonth(rec.risala) : 0,
  };
}

// ek member ka kul
export function memberTotal(rec: MonthRecord | undefined, slots: WeekSlot[]): { done: number; of: number } {
  const c = countsOf(rec, slots);
  return { done: c.khamosh + c.nekAmal + c.muzakra + c.risala, of: 2 + 2 * slots.length };
}

// kitne members ne kiya
export function doneByMembers(records: Map<string, MonthRecord>, memberIds: string[], activity: Activity, week = 0): number {
  return memberIds.filter((id) => isDone(records.get(id), activity, week)).length;
}
