// "Member ke hisaab se": poori table. Har member ki ek line, usmein chaaron amal aur har hafta.
// Phone par table side mein sarakti hai, lekin member ka naam jagah par tika rehta hai (sticky).

import { useI18n } from "../../i18n";
import { toggleActivity } from "../../db/records";
import { countsOf, doneByMembers, isDone, memberTotal } from "../../domain/tracker";
import type { Activity } from "../../domain/types";
import CheckBox from "./CheckBox";
import type { TrackerProps } from "./TrackerPage";

export default function ByMember({ monthKey, slots, members, records }: TrackerProps) {
  const { t } = useI18n();
  const ids = members.map((m) => m.id);
  const weeks = slots.map((s) => s.number);

  // Table ke column: (amal, hafta). Hafta 0 matlab "mahine mein ek baar".
  const names = t.tracker.activities;
  const cols: { activity: Activity; week: number; head: string; group: string }[] = [
    { activity: "khamosh", week: 0, head: "", group: names.khamosh },
    ...weeks.map((w) => ({ activity: "muzakra" as Activity, week: w, head: `${w}`, group: names.muzakra })),
    ...weeks.map((w) => ({ activity: "risala" as Activity, week: w, head: `${w}`, group: names.risala })),
    { activity: "nekAmal", week: 0, head: "", group: names.nekAmal },
  ];
  const groups = [
    { label: names.khamosh, span: 1 },
    { label: names.muzakra, span: weeks.length },
    { label: names.risala, span: weeks.length },
    { label: names.nekAmal, span: 1 },
  ];

  const stickyHead = "sticky left-0 z-[1] bg-[#052a1e] text-left";
  const stickyCell = "sticky left-0 z-[1] bg-white text-left";

  return (
    <div className="space-y-3">

      <div className="overflow-x-auto rounded-2xl bg-white shadow-md shadow-[#052a1e]/10 ring-1 ring-[#b8912f]/40">
        <table className="w-full border-separate border-spacing-0 text-sm [&_td]:border-b [&_td]:border-r [&_td]:border-[#b8912f]/35 [&_th]:border-b [&_th]:border-r [&_th]:border-white/25 [&_td:last-child]:border-r-0 [&_thead_tr:first-child_th:last-child]:border-r-0 [&_tfoot_td]:border-b-0">
          <thead className="bg-[#052a1e] text-[#fffdf6]">
            <tr>
              <th rowSpan={2} className={stickyHead + " min-w-[120px] px-3 py-2"}>
                {t.tracker.member}
              </th>
              {groups.map((g) => (
                <th
                  key={g.label}
                  colSpan={g.span}
                  rowSpan={g.span === 1 ? 2 : 1} // mahine mein ek baar wale amal ke neeche hafte ka number nahi aata
                  className="min-w-[88px] px-2 py-2 text-center leading-tight"
                >
                  {g.label}
                </th>
              ))}
              <th rowSpan={2} className="px-3 py-2 text-center">
                {t.tracker.total}
              </th>
            </tr>
            <tr>
              {cols.map((c, i) =>
                c.head ? (
                  <th key={i} className="px-1 py-1 text-center text-xs font-bold text-[#f3e8c8]">
                    {c.head}
                  </th>
                ) : null,
              )}
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const rec = records.get(m.id);
              const total = memberTotal(rec, slots);
              return (
                <tr key={m.id}>
                  <td className={stickyCell + " max-w-[170px] break-words px-3 py-2 font-bold leading-tight"}>{m.name}</td>
                  {cols.map((c, i) => (
                    <td key={i} className="p-1 text-center">
                      <div className="flex justify-center">
                        <CheckBox
                          on={isDone(rec, c.activity, c.week)}
                          label={`${m.name}: ${c.group} ${c.head}`}
                          size={40}
                          onClick={() => toggleActivity(monthKey, m.id, c.activity, c.week)}
                        />
                      </div>
                    </td>
                  ))}
                  <td className="px-3 text-center font-bold text-emerald-main">
                    {total.done}/{total.of}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-emerald-soft">
            <tr className="font-bold text-emerald-main">
              <td className="sticky left-0 z-[1] bg-emerald-soft px-3 py-2 text-left">{t.tracker.total}</td>
              {cols.map((c, i) => (
                <td key={i} className="px-1 text-center">
                  {doneByMembers(records, ids, c.activity, c.week)}
                </td>
              ))}
              <td className="px-3 text-center">
                {members.reduce((sum, m) => {
                  const c = countsOf(records.get(m.id), slots);
                  return sum + c.khamosh + c.nekAmal + c.muzakra + c.risala;
                }, 0)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
