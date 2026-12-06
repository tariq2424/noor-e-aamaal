// calendar: din aur weekday Date se nikalte hain, isliye leap year apne aap sahi.
// Rules: mahina 1 se last date. Hafta Shanivar se shuru. 1 tareekh se pehle ke din kisi hafte me nahi.
// Aakhri hafta mahine ke end par kat jaata hai. 4 Shanivar = 4 hafte, 5 = 5.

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

// month 1..12. Date(y, m, 0) pichhle mahine ka last din deta hai = is mahine ke din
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

// dikhane wala mahina: aaj ka, par shuruaat se pehle ka nahi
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

// khamosh shahzada: mahine ki 1 tareekh
export function khamoshDate(key: MonthKey): string {
  const { year, month } = parseMonthKey(key);
  return toDateString(year, month, 1);
}

export function todayString(now: Date = new Date()): string {
  return toDateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
