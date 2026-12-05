// Backup ki file: poora data ek JSON file mein. Sirf pure functions (database ko nahi chhoote),
// taaki inka test ho sake. Restore karte waqt file ko pehle jaanchte hain, galat file se data kharab na ho.

import type { Member, MonthRecord } from "./types";

export const BACKUP_APP = "noor-e-aamaal";
export const BACKUP_FORMAT = 1;

export interface BackupFile {
  app: typeof BACKUP_APP;
  format: number;
  exportedAt: string; // ISO time
  members: Member[];
  records: MonthRecord[];
}

export type ParseResult = { ok: true; data: BackupFile } | { ok: false; reason: "notJson" | "wrongFile" | "newer" | "damaged" };

export function buildBackup(members: Member[], records: MonthRecord[], now = new Date()): BackupFile {
  return { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now.toISOString(), members, records };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isMonthKey = (v: unknown): v is string => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const isWeekList = (v: unknown): v is number[] => Array.isArray(v) && v.every((n) => Number.isInteger(n) && n >= 1 && n <= 6);

function validMember(m: unknown): m is Member {
  return (
    isObj(m) &&
    typeof m.id === "string" &&
    m.id.length > 0 &&
    typeof m.name === "string" &&
    typeof m.notes === "string" &&
    typeof m.active === "boolean" &&
    isMonthKey(m.joinedMonth) &&
    typeof m.createdAt === "number"
  );
}

function validRecord(r: unknown): r is MonthRecord {
  return (
    isObj(r) &&
    typeof r.id === "string" &&
    isMonthKey(r.monthKey) &&
    typeof r.memberId === "string" &&
    r.id === `${r.monthKey}|${r.memberId}` &&
    typeof r.khamosh === "boolean" &&
    typeof r.nekAmal === "boolean" &&
    isWeekList(r.muzakra) &&
    isWeekList(r.risala)
  );
}

export function parseBackup(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: "notJson" };
  }
  if (!isObj(raw) || raw.app !== BACKUP_APP) return { ok: false, reason: "wrongFile" };
  if (typeof raw.format !== "number" || raw.format > BACKUP_FORMAT) return { ok: false, reason: "newer" };
  if (!Array.isArray(raw.members) || !Array.isArray(raw.records)) return { ok: false, reason: "damaged" };
  if (!raw.members.every(validMember) || !raw.records.every(validRecord)) return { ok: false, reason: "damaged" };
  const ids = new Set((raw.members as Member[]).map((m) => m.id));
  if (ids.size !== raw.members.length) return { ok: false, reason: "damaged" }; // do member ka ek id
  return {
    ok: true,
    data: {
      app: BACKUP_APP,
      format: raw.format,
      exportedAt: typeof raw.exportedAt === "string" ? raw.exportedAt : "",
      members: raw.members as Member[],
      records: raw.records as MonthRecord[],
    },
  };
}

// File ka naam: "Noor-e-Aamaal backup 2027-01-20.json"
export function backupFileName(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `Noor-e-Aamaal backup ${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`;
}

// Kitne din ho gaye pichhle backup ko (None = kabhi nahi liya)
export function daysSince(iso: string | null, now = new Date()): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return Math.max(0, Math.floor((now.getTime() - t) / 86_400_000));
}
