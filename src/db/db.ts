// Phone ke andar ka database (IndexedDB). Dexie us par aasaan raasta deta hai.
// Saara data sirf mummy ke phone mein rehta hai, kahin upload nahi hota.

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
    // Version 2 (Phase 3): tracker ke records. Purana members ka data bina chhede wahin rehta hai.
    this.version(2).stores({
      members: "id, name, active",
      records: "id, monthKey, memberId",
    });
  }
}

export const db = new NoorDatabase();

// Browser se kehte hain ki ye data na hataye. Har browser maanta nahi, isliye backup phir bhi zaroori hai.
export async function askForPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // Na mile to koi baat nahi, app chalta rahega.
  }
}
