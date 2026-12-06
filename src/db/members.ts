// members ke saare db kaam

import { db } from "./db";
import { trackingMonthKey } from "../domain/calendar";
import { START_MONTH } from "../config/app";
import type { Member } from "../domain/types";

// randomUUID purane browser me nahi hota
function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export async function addMember(name: string, notes: string): Promise<string> {
  const member: Member = {
    id: newId(),
    name: name.trim(),
    notes: notes.trim(),
    active: true,
    joinedMonth: trackingMonthKey(START_MONTH),
    createdAt: Date.now(),
  };
  await db.members.add(member);
  return member.id;
}

export async function updateMember(id: string, name: string, notes: string): Promise<void> {
  await db.members.update(id, { name: name.trim(), notes: notes.trim() });
}

export async function setMemberActive(id: string, active: boolean): Promise<void> {
  await db.members.update(id, { active });
}

// member hatao, uske saare records bhi hat jaate hain
export async function deleteMember(id: string): Promise<void> {
  await db.transaction("rw", db.members, db.records, async () => {
    await db.records.where("memberId").equals(id).delete();
    await db.members.delete(id);
  });
}
