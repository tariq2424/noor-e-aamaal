// backup / restore ke db kaam

import { db } from "./db";
import { buildBackup, parseBackup, type BackupFile, type ParseResult } from "../domain/backup";

const LAST_KEY = "noor-last-backup";

export async function createBackup(): Promise<BackupFile> {
  const [members, records] = await Promise.all([db.members.toArray(), db.records.toArray()]);
  return buildBackup(members, records);
}

export function readFile(file: File): Promise<ParseResult> {
  return file.text().then(parseBackup, () => ({ ok: false, reason: "notJson" }) as ParseResult);
}

// restore ek transaction me (beech me fail ho to purana data bacha rehta hai)
export async function restoreBackup(data: BackupFile): Promise<void> {
  await db.transaction("rw", db.members, db.records, async () => {
    await db.members.clear();
    await db.records.clear();
    await db.members.bulkAdd(data.members);
    await db.records.bulkAdd(data.records);
  });
}

export function lastBackupAt(): string | null {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
}

export function markBackupDone(): void {
  try {
    localStorage.setItem(LAST_KEY, new Date().toISOString());
  } catch {
    /* ignore */
  }
}
