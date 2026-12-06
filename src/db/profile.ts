// profile = wo member jis par isSelf true hai. Alag table nahi, isliye backup me apne aap aata hai

import { db } from "./db";
import { addMember } from "./members";

const clean = (v: string, max: number) => v.trim().slice(0, max);

export const NAME_MAX = 40;
export const CITY_MAX = 30;

export async function getProfile() {
  return db.members.filter((m) => m.isSelf === true).first();
}

// naya profile (member bhi ban jaata hai)
export async function createProfile(name: string, city: string): Promise<void> {
  const id = await addMember(clean(name, NAME_MAX), "");
  await db.members.update(id, { isSelf: true, city: clean(city, CITY_MAX) });
}

// list ke member ko hi profile bana do
export async function adoptProfile(memberId: string, name: string, city: string): Promise<void> {
  await db.transaction("rw", db.members, async () => {
    await db.members.toCollection().modify((m) => {
      if (m.isSelf) delete m.isSelf; // ek hi profile
    });
    await db.members.update(memberId, { isSelf: true, name: clean(name, NAME_MAX), city: clean(city, CITY_MAX) });
  });
}

export async function updateProfile(name: string, city: string): Promise<void> {
  const me = await getProfile();
  if (me) await db.members.update(me.id, { name: clean(name, NAME_MAX), city: clean(city, CITY_MAX) });
}

// profile hatao: member aur uske records rehte hain
export async function removeProfile(): Promise<void> {
  await db.members.toCollection().modify((m) => {
    if (m.isSelf) delete m.isSelf;
  });
}
