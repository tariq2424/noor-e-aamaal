// IndexedDB (Dexie). Data sirf phone me rehta hai, upload nahi hota

import Dexie, { type Table } from "dexie";
import type { Member, MonthRecord } from "../domain/types";

class NoorDatabase extends Dexie {
  members!: Table<Member, string>;
  records!: Table<MonthRecord, string>;

  constructor() {
    super("noor-e-aamaal");
    this.version(1).stores({
      members: "id, name, active",
    });
    // v2: records table
    this.version(2).stores({
      members: "id, name, active",
      records: "id, monthKey, memberId",
    });
  }
}

export const db = new NoorDatabase();

// browser se kehte hain data na hataye (pakka nahi, isliye backup)
export async function askForPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // ignore
  }
}
