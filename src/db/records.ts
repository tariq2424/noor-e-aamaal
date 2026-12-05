// Tracker ke records ka database kaam. Screen sirf "tap hua" batati hai, baaki yahin hota hai.

import { db } from "./db";
import { emptyRecord, recordId, toggled } from "../domain/tracker";
import type { Activity, MonthKey } from "../domain/types";

// Tap: record na ho to naya banta hai, ho to us activity ka ho gaya <-> baaki.
// Transaction mein, taaki do tap ek saath aaye to bhi koi na khoye.
export async function toggleActivity(monthKey: MonthKey, memberId: string, activity: Activity, week = 0): Promise<void> {
  await db.transaction("rw", db.records, async () => {
    const id = recordId(monthKey, memberId);
    const current = (await db.records.get(id)) ?? emptyRecord(monthKey, memberId);
    await db.records.put(toggled(current, activity, week));
  });
}
