// Mahine badalne aur purane mahine dekhne ka hisaab (bina database ke, sirf function).
// Rollover ka matlab: har mahina apni alag "key" (2027-01) ka record rakhta hai. Nayi tareekh aate hi
// naya mahina khaali shuru hota hai aur purana wahin safe rehta hai, kuch hataya nahi jaata.

import { addMonths } from "./calendar";
import { countsOf, memberTotal } from "./tracker";
import type { Member, MonthKey, MonthRecord, WeekSlot } from "./types";

// Aaj ke mahine se leke shuruaat tak, naya pehle: ["2027-03", "2027-02", "2027-01"].
export function monthKeysNewestFirst(start: MonthKey, current: MonthKey): MonthKey[] {
  const keys: MonthKey[] = [];
  for (let k = current; k >= start; k = addMonths(k, -1)) keys.push(k);
  return keys;
}

// Kisi mahine mein kaam hua ho to true.
function hasAnyMark(rec: MonthRecord | undefined, slots: WeekSlot[]): boolean {
  if (!rec) return false;
  const c = countsOf(rec, slots);
  return c.khamosh + c.nekAmal + c.muzakra + c.risala > 0;
}

// Us mahine ki list mein kaun dikhega:
//  - jo us mahine tak (ya pehle) judi ho, aur
//  - aaj ke mahine mein sirf active; purane mahine mein active ya jiska us mahine record bana ho.
// Isse naye member purane mahino mein nahi dikhte, aur jo baad mein inactive hui uska purana record nahi jaata.
export function membersForMonth(
  members: Member[],
  records: MonthRecord[],
  monthKey: MonthKey,
  currentKey: MonthKey,
  slots: WeekSlot[],
): Member[] {
  const byMember = new Map(records.map((r) => [r.memberId, r]));
  return members.filter((m) => {
    if (m.joinedMonth > monthKey) return false;
    if (m.active) return true;
    return monthKey !== currentKey && hasAnyMark(byMember.get(m.id), slots);
  });
}

export interface MonthSummary {
  members: number;
  done: number;
  of: number;
  percent: number;
  khamosh: { done: number; of: number };
  muzakra: { done: number; of: number };
  risala: { done: number; of: number };
  nekAmal: { done: number; of: number };
}

// Ek mahine ka saar: kitne members, kitna kaam hua, kitna hona tha, har amal ki ginti.
export function monthSummary(memberList: Member[], records: MonthRecord[], slots: WeekSlot[]): MonthSummary {
  const byMember = new Map(records.map((r) => [r.memberId, r]));
  const n = memberList.length;
  const s: MonthSummary = {
    members: n,
    done: 0,
    of: 0,
    percent: 0,
    khamosh: { done: 0, of: n },
    muzakra: { done: 0, of: n * slots.length },
    risala: { done: 0, of: n * slots.length },
    nekAmal: { done: 0, of: n },
  };
  for (const m of memberList) {
    const rec = byMember.get(m.id);
    const tot = memberTotal(rec, slots);
    const c = countsOf(rec, slots);
    s.done += tot.done;
    s.of += tot.of;
    s.khamosh.done += c.khamosh;
    s.nekAmal.done += c.nekAmal;
    s.muzakra.done += c.muzakra;
    s.risala.done += c.risala;
  }
  s.percent = s.of ? Math.round((s.done / s.of) * 100) : 0;
  return s;
}
