// shared types. monthKey hamesha "2027-01" jaisa text

export type MonthKey = string;

// ek hafte ka slot (Shanivar se)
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
  // profile wale member par hi isSelf
  isSelf?: boolean;
  city?: string;
}

// khamosh / nekAmal monthly, muzakra / risala weekly
export type Activity = "khamosh" | "muzakra" | "risala" | "nekAmal";
export type WeeklyActivity = "muzakra" | "risala";

// ek member ka ek mahine ka record, sirf wahi jo ho gaya
export interface MonthRecord {
  id: string; // "2027-01|<memberId>"
  monthKey: MonthKey;
  memberId: string;
  khamosh: boolean;
  nekAmal: boolean;
  muzakra: number[]; // jin hafton ke number mein ho gaya, jaise [1, 2, 4]
  risala: number[];
}
