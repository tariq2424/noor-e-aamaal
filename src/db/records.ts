// tracker records ke db kaam

import { db } from "./db";
import { emptyRecord, recordId, toggled } from "../domain/tracker";
import type { Activity, MonthKey } from "../domain/types";

// tap: ho gaya <-> baaki. Transaction me, taaki do tap ek saath aayein to bhi koi na khoye
export async function toggleActivity(monthKey: MonthKey, memberId: string, activity: Activity, week = 0): Promise<void> {
  await db.transaction("rw", db.records, async () => {
    const id = recordId(monthKey, memberId);
    const current = (await db.records.get(id)) ?? emptyRecord(monthKey, memberId);
    await db.records.put(toggled(current, activity, week));
  });
}
