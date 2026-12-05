// History: shuruaat se aaj tak ke saare mahine, naya pehle. Har mahine ka saar ek card mein.
// Card dabane par us mahine ka tracker khulta hai (dekhne aur badalne ke liye).

import { useMemo } from "react";
import { Link } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { ChevronRight } from "lucide-react";
import { db } from "../../db/db";
import { useI18n } from "../../i18n";
import { START_MONTH } from "../../config/app";
import { getWeekSlots, parseMonthKey, trackingMonthKey } from "../../domain/calendar";
import { membersForMonth, monthKeysNewestFirst, monthSummary } from "../../domain/history";
import type { Member, MonthRecord } from "../../domain/types";
import PageTitle from "../../components/PageTitle";
import type { Activity } from "../../domain/types";

const ORDER: Activity[] = ["khamosh", "muzakra", "risala", "nekAmal"];

export default function HistoryPage() {
  const { t } = useI18n();
  const currentKey = trackingMonthKey(START_MONTH);
  const keys = monthKeysNewestFirst(START_MONTH, currentKey);

  const members = useLiveQuery(() => db.members.toArray(), [], [] as Member[]);
  const records = useLiveQuery(() => db.records.toArray(), [], [] as MonthRecord[]);

  const cards = useMemo(
    () =>
      keys.map((key) => {
        const slots = getWeekSlots(key);
        const recs = records.filter((r) => r.monthKey === key);
        const list = membersForMonth(members, recs, key, currentKey, slots);
        return { key, summary: monthSummary(list, recs, slots) };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [members, records, currentKey],
  );

  return (
    <div className="space-y-4">
      <PageTitle>{t.history.title}</PageTitle>

      <ul className="stagger space-y-3">
        {cards.map(({ key, summary: s }) => {
          const { year, month } = parseMonthKey(key);
          const isCurrent = key === currentKey;
          return (
            <li key={key}>
              <Link
                replace
                to={isCurrent ? "/tracker" : `/tracker?month=${key}`}
                className={
                  "block rounded-2xl border bg-white p-4 shadow-md shadow-[#052a1e]/10 transition-all duration-150 active:scale-[0.99] " +
                  (isCurrent ? "border-[#e2bf55]" : "border-gold/40")
                }
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-bold">
                      {t.months[month - 1]} {year}
                    </p>
                    <p className="text-sm text-ink/70">
                      {s.members} {t.history.members}
                      {isCurrent && (
                        <span className="ml-2 rounded-full bg-[#052a1e] px-2 py-0.5 text-xs font-bold text-[#fffdf6]">{t.history.current}</span>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="text-2xl font-bold text-emerald-main">{s.percent}%</span>
                    <ChevronRight size={20} className="text-ink/40" aria-hidden="true" />
                  </div>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-emerald-soft">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#12905a] to-[#e2bf55]" style={{ width: `${s.percent}%` }} />
                </div>

                <div className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  {ORDER.map((a) => (
                    <p key={a} className="flex justify-between gap-2">
                      <span className="text-ink/70">{t.tracker.activities[a]}</span>
                      <span className="font-bold">
                        {s[a].done}/{s[a].of}
                      </span>
                    </p>
                  ))}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {keys.length === 1 && <p className="rounded-xl bg-gold-soft px-3 py-2 text-sm">{t.history.onlyOne}</p>}
    </div>
  );
}
