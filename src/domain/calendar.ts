// Calendar ka saara hisaab yahin hai. Mahine ke din ya weekday kahin likhe nahi hain,
// sab JavaScript ke Date se nikalte hain, isliye leap year aur saal badalna apne aap sahi rehta hai.
//
// Rules (mummy se tay hue):
//  - Mahina 1 tareekh se aakhri tareekh tak.
//  - Har Shanivar se naya hafta shuru. 1 tareekh se pehle Shanivar tak ke din kisi hafte mein nahi ginte.
//  - Mahine ke aakhir ka hafta mahine ki aakhri tareekh par kat jaata hai.
//  - 4 Shanivar to 4 hafte, 5 Shanivar to 5 hafte.

import type { MonthKey, WeekSlot } from "./types";

const SATURDAY = 6;

const pad = (n: number) => String(n).padStart(2, "0");

export function makeMonthKey(year: number, month: number): MonthKey {
  return `${year}-${pad(month)}`;
}

export function parseMonthKey(key: MonthKey): { year: number; month: number } {
  const [y, m] = key.split("-").map(Number);
  return { year: y, month: m };
}

export function toDateString(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

// month yahan 1 se 12 hai. Date(year, month, 0) pichhle mahine ka aakhri din deta hai,
// yani is mahine ke kul din.
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

// 0 = Itwar ... 6 = Shanivar
export function weekdayOf(year: number, month: number, day: number): number {
  return new Date(year, month - 1, day).getDay();
}

export function currentMonthKey(now: Date = new Date()): MonthKey {
  return makeMonthKey(now.getFullYear(), now.getMonth() + 1);
}

// App jis mahine ko dikhaye: aaj ka mahina, lekin shuruaat ke mahine se pehle ka nahi.
// "2027-01" jaisi key text mein bhi sahi tareeke se chhoti-badi tulti hai.
export function trackingMonthKey(start: MonthKey, now: Date = new Date()): MonthKey {
  const current = currentMonthKey(now);
  return current < start ? start : current;
}

export function addMonths(key: MonthKey, delta: number): MonthKey {
  const { year, month } = parseMonthKey(key);
  const index = year * 12 + (month - 1) + delta;
  return makeMonthKey(Math.floor(index / 12), (index % 12) + 1);
}

export function getWeekSlots(key: MonthKey): WeekSlot[] {
  const { year, month } = parseMonthKey(key);
  const lastDay = daysInMonth(year, month);
  const slots: WeekSlot[] = [];

  for (let day = 1; day <= lastDay; day++) {
    if (weekdayOf(year, month, day) !== SATURDAY) continue;
    const endDay = Math.min(day + 6, lastDay);
    slots.push({
      number: slots.length + 1,
      start: toDateString(year, month, day),
      end: toDateString(year, month, endDay),
    });
  }
  return slots;
}

// Khamosh Shahzada ki umeed ki tareekh: mahine ki 1 tareekh.
export function khamoshDate(key: MonthKey): string {
  const { year, month } = parseMonthKey(key);
  return toDateString(year, month, 1);
}

export function todayString(now: Date = new Date()): string {
  return toDateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
