// Poore app mein use hone wale type. "monthKey" hamesha "2027-01" jaisa text hota hai.

export type MonthKey = string;

// Ek hafte ka slot: Shanivar se shuru, mahine ke aakhir par kata hua.
export interface WeekSlot {
  number: number; // 1, 2, 3 ...
  start: string; // "2027-01-02"
  end: string; // "2027-01-08"
}

export interface Member {
  id: string;
  name: string;
  notes: string;
  active: boolean;
  joinedMonth: MonthKey; // is mahine se tracking shuru
  createdAt: number;
  // Profile: jo zimmedar app chalati hain wo khud bhi ek member hain. Sirf unhi par isSelf hota hai.
  isSelf?: boolean;
  city?: string;
}

// Chaar amal. khamosh aur nekAmal mahine mein ek baar, muzakra aur risala har hafte.
export type Activity = "khamosh" | "muzakra" | "risala" | "nekAmal";
export type WeeklyActivity = "muzakra" | "risala";

// Ek member ka ek mahine ka record. Sirf wahi likha jaata hai jo "ho gaya"; baaki khaali.
export interface MonthRecord {
  id: string; // "2027-01|<memberId>"
  monthKey: MonthKey;
  memberId: string;
  khamosh: boolean;
  nekAmal: boolean;
  muzakra: number[]; // jin hafton ke number mein ho gaya, jaise [1, 2, 4]
  risala: number[];
}
