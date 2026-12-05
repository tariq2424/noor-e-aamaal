// Phone aur chhote tablet ke liye "Member ke hisaab se": har member ka ek card.
// Card ke andar chaaron amal, aur weekly amal ke saare hafte ek hi line mein (side-scroll ki zaroorat nahi).
// Bade screen par yahi cheez table ban jaati hai (ByMember.tsx).

import { useI18n } from "../../i18n";
import Avatar from "../../components/Avatar";
import { toggleActivity } from "../../db/records";
import { doneByMembers, isDone, memberTotal } from "../../domain/tracker";
import type { Activity } from "../../domain/types";
import CheckBox from "./CheckBox";
import type { TrackerProps } from "./TrackerPage";

export default function MemberCards({ monthKey, slots, members, records }: TrackerProps) {
  const { t } = useI18n();
  const names = t.tracker.activities;
  const ids = members.map((m) => m.id);
  const weeks = slots.map((s) => s.number);

  // Mahine mein ek baar wale amal: naam left mein, dabba right mein.
  const monthlyRow = (m: { id: string; name: string }, activity: Activity) => (
    <div className="flex items-center justify-between gap-3 border-t border-gold/25 py-2">
      <span className="font-bold">{names[activity]}</span>
      <CheckBox
        on={isDone(records.get(m.id), activity)}
        label={`${m.name}: ${names[activity]}`}
        size={48}
        onClick={() => toggleActivity(monthKey, m.id, activity, 0)}
      />
    </div>
  );

  // Har hafte wale amal: naam upar, neeche hafta 1..N ke dabbe barabar baante hue.
  const weeklyRow = (m: { id: string; name: string }, activity: "muzakra" | "risala") => (
    <div className="border-t border-gold/25 py-2">
      <p className="mb-1 font-bold">{names[activity]}</p>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}>
        {weeks.map((w) => (
          <div key={w} className="flex flex-col items-center gap-1">
            <span className="text-xs font-bold text-ink/60">{w}</span>
            <CheckBox
              on={isDone(records.get(m.id), activity, w)}
              label={`${m.name}: ${names[activity]} ${t.tracker.week} ${w}`}
              size={48}
              onClick={() => toggleActivity(monthKey, m.id, activity, w)}
            />
          </div>
        ))}
      </div>
    </div>
  );

  const everyone: { label: string; done: number; of: number }[] = [
    { label: names.khamosh, done: doneByMembers(records, ids, "khamosh"), of: ids.length },
    {
      label: names.muzakra,
      done: weeks.reduce((n, w) => n + doneByMembers(records, ids, "muzakra", w), 0),
      of: ids.length * weeks.length,
    },
    {
      label: names.risala,
      done: weeks.reduce((n, w) => n + doneByMembers(records, ids, "risala", w), 0),
      of: ids.length * weeks.length,
    },
    { label: names.nekAmal, done: doneByMembers(records, ids, "nekAmal"), of: ids.length },
  ];

  return (
    <div className="space-y-3">


      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
        {members.map((m) => {
          const total = memberTotal(records.get(m.id), slots);
          return (
            <li key={m.id} className="min-w-0 rounded-2xl border border-gold/40 bg-white p-3 shadow-md shadow-[#052a1e]/10">
              <div className="mb-1 flex items-center gap-3">
                <Avatar name={m.name} />
                <p className="min-w-0 flex-1 break-words text-lg font-bold leading-tight">{m.name}</p>
                <span className="shrink-0 rounded-full bg-emerald-soft px-3 py-1 text-sm font-bold text-emerald-main">
                  {total.done}/{total.of}
                </span>
              </div>
              {monthlyRow(m, "khamosh")}
              {weeklyRow(m, "muzakra")}
              {weeklyRow(m, "risala")}
              {monthlyRow(m, "nekAmal")}
            </li>
          );
        })}
      </ul>

      {/* Sab members ko milakar */}
      <div className="rounded-2xl border border-gold/40 bg-emerald-soft p-3">
        <p className="mb-1 font-bold text-emerald-main">{t.tracker.total}</p>
        {everyone.map((r) => (
          <p key={r.label} className="flex justify-between gap-3 py-0.5 text-sm">
            <span>{r.label}</span>
            <span className="font-bold text-emerald-main">
              {r.done}/{r.of}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}
