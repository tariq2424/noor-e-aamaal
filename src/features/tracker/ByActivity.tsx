// "Aamaal ke hisaab se": ek amal (aur weekly ho to ek hafta) chuno, phir saare members par tap karo.

import { useState } from "react";
import { useI18n } from "../../i18n";
import Avatar from "../../components/Avatar";
import Card from "../../components/Card";
import { toggleActivity } from "../../db/records";
import { todayString } from "../../domain/calendar";
import { ACTIVITIES, doneByMembers, isDone, isWeekly } from "../../domain/tracker";
import type { Activity } from "../../domain/types";
import CheckBox from "./CheckBox";
import type { TrackerProps } from "./TrackerPage";

const dayOf = (date: string) => Number(date.slice(8));

export default function ByActivity({ monthKey, slots, members, records }: TrackerProps) {
  const { t } = useI18n();
  const [activity, setActivity] = useState<Activity>("khamosh");
  // Agar ye chalta hua mahina hai to aaj ka hafta pehle se chuna hota hai.
  const today = todayString();
  const [week, setWeek] = useState(slots.find((s) => today >= s.start && today <= s.end)?.number ?? 1);
  const weekly = isWeekly(activity);
  const w = weekly ? week : 0;

  const done = doneByMembers(records, members.map((m) => m.id), activity, w);
  const percent = members.length ? Math.round((done / members.length) * 100) : 0;
  const slot = slots.find((s) => s.number === week);
  const monthName = t.months[Number(monthKey.slice(5)) - 1];

  return (
    <div className="space-y-4">
      {/* Amal chuno */}
      <div className="grid grid-cols-2 gap-2">
        {ACTIVITIES.map((a) => (
          <button
            key={a}
            aria-pressed={activity === a}
            onClick={() => setActivity(a)}
            className={
              "rounded-2xl border-2 px-3 py-2 text-left leading-tight transition-all duration-200 active:scale-[0.97] " +
              (activity === a
                ? "border-[#052a1e] bg-gradient-to-br from-[#12905a] to-emerald-main text-white shadow-md shadow-[#052a1e]/30"
                : "border-gold/40 bg-white text-ink")
            }
          >
            <span className="block text-[15px] font-bold">{t.tracker.activities[a]}</span>
            <span className={"block text-xs " + (activity === a ? "text-white/80" : "text-ink/60")}>
              {isWeekly(a) ? t.tracker.weekly : t.tracker.monthly}
            </span>
          </button>
        ))}
      </div>

      {/* Hafta chuno (sirf weekly amal mein) */}
      {weekly && (
        <div>
          <p className="mb-2 text-sm font-bold text-emerald-main">{t.tracker.chooseWeek}</p>
          <div className="flex flex-wrap gap-2">
            {slots.map((s) => (
              <button
                key={s.number}
                aria-pressed={week === s.number}
                onClick={() => setWeek(s.number)}
                className={
                  "min-w-[56px] rounded-xl border-2 px-3 py-1 text-sm font-bold transition-all duration-200 active:scale-95 " +
                  (week === s.number ? "border-[#e2bf55] bg-[#052a1e] text-[#fffdf6]" : "border-gold/40 bg-white text-ink")
                }
              >
                {t.tracker.week} {s.number}
              </button>
            ))}
          </div>
          {slot && (
            <p className="mt-2 text-sm text-ink/70">
              {dayOf(slot.start)} {monthName} {t.home.to} {dayOf(slot.end)} {monthName}
            </p>
          )}
        </div>
      )}

      {/* Kitne ho gaye */}
      <Card>
        <div className="flex items-end justify-between">
          <p className="text-ink/70">{t.tracker.done}</p>
          <p className="text-2xl font-bold text-emerald-main">
            {done} <span className="text-base font-normal text-ink/60">{t.tracker.of} {members.length}</span>
          </p>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-emerald-soft">
          <div className="h-full rounded-full bg-gradient-to-r from-[#12905a] to-[#e2bf55] transition-[width] duration-500 ease-out" style={{ width: `${percent}%` }} />
        </div>
      </Card>


      {/* Members ki list */}
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 md:grid-cols-2">
        {members.map((m) => {
          const on = isDone(records.get(m.id), activity, w);
          return (
            <li
              key={m.id}
              className={
                "flex min-w-0 items-center gap-3 rounded-2xl border bg-white p-3 " + (on ? "border-emerald-main/60" : "border-gold/40")
              }
            >
              <Avatar name={m.name} />
              <div className="min-w-0 flex-1">
                <p className="break-words font-bold leading-tight">{m.name}</p>
                <p className={"text-sm " + (on ? "text-emerald-main" : "text-ink/60")}>{on ? t.tracker.done : t.tracker.pending}</p>
              </div>
              <CheckBox on={on} label={`${m.name}: ${t.tracker.activities[activity]}`} onClick={() => toggleActivity(monthKey, m.id, activity, w)} size={48} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
