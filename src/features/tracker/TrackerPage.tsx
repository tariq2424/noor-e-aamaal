// Tracker: ek mahine ka hisaab. Upar se mahina badal sakte hain (shuruaat ke mahine se aaj tak).
// Do tarah se dekh sakte hain:
//  1. Member ke hisaab se: poori table, ek member ki saari ginti ek hi line mein.
//  2. Aamaal ke hisaab se: ek amal chuno, saare members ki list, tap karke "ho gaya".
// Dono ek hi database record se chalte hain, isliye ek jagah badlo to dusri mein bhi badal jaata hai.

import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { db } from "../../db/db";
import { useI18n } from "../../i18n";
import { START_MONTH } from "../../config/app";
import { addMonths, getWeekSlots, parseMonthKey, trackingMonthKey } from "../../domain/calendar";
import { membersForMonth } from "../../domain/history";
import type { Member, MonthRecord } from "../../domain/types";
import PageTitle from "../../components/PageTitle";
import ByActivity from "./ByActivity";
import ByMember from "./ByMember";
import MemberCards from "./MemberCards";
import { useMediaQuery } from "../../hooks/useMediaQuery";

type View = "activity" | "member";
const VIEW_KEY = "noor-tracker-view";

// Pichli baar jo view chuna tha wahi yaad rehta hai. Pehli baar "member" khulta hai.
function savedView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === "activity" ? "activity" : "member";
  } catch {
    return "member";
  }
}

export default function TrackerPage() {
  const { t } = useI18n();
  const [view, setViewState] = useState<View>(savedView);
  const [params, setParams] = useSearchParams();
  // 1024px se chaudi screen par poori table, usse chhoti (phone/tablet) par har member ka card.
  const wide = useMediaQuery("(min-width: 1024px)");

  function setView(v: View) {
    setViewState(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      // Save na ho to koi baat nahi.
    }
  }

  // Kaun sa mahina: address mein ?month=2027-01 ho to wahi (agar hadd ke andar), warna aaj ka mahina.
  const currentKey = trackingMonthKey(START_MONTH);
  const asked = params.get("month");
  const validAsk = asked && /^\d{4}-\d{2}$/.test(asked) && asked >= START_MONTH && asked <= currentKey;
  const monthKey = validAsk ? asked : currentKey;
  const isCurrent = monthKey === currentKey;
  const { year, month } = parseMonthKey(monthKey);
  const slots = getWeekSlots(monthKey);

  const canPrev = addMonths(monthKey, -1) >= START_MONTH;
  const canNext = addMonths(monthKey, 1) <= currentKey;
  function goMonth(delta: number) {
    const key = addMonths(monthKey, delta);
    if (key < START_MONTH || key > currentKey) return;
    setParams(key === currentKey ? {} : { month: key }, { replace: true });
  }

  const allMembers = useLiveQuery(() => db.members.toArray(), [], [] as Member[]);
  const rows = useLiveQuery(() => db.records.where("monthKey").equals(monthKey).toArray(), [monthKey], [] as MonthRecord[]);
  const records = useMemo(() => new Map(rows.map((r) => [r.memberId, r])), [rows]);
  const members = useMemo(
    () => membersForMonth(allMembers, rows, monthKey, currentKey, slots).sort((a, b) => a.name.localeCompare(b.name)),
    [allMembers, rows, monthKey, currentKey, slots],
  );

  const tabs: { id: View; label: string }[] = [
    { id: "member", label: t.tracker.byMember },
    { id: "activity", label: t.tracker.byActivity },
  ];

  const arrow = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white transition-all duration-150 active:scale-90 disabled:opacity-30";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PageTitle>{t.tracker.title}</PageTitle>
        <Link
          replace
          to={isCurrent ? "/report" : `/report?month=${monthKey}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e2bf55] bg-[#052a1e] px-4 text-sm font-bold text-[#fffdf6] shadow transition-all duration-150 active:scale-95"
        >
          <FileText size={18} aria-hidden="true" />
          {t.report.button}
        </Link>
      </div>

      {/* Mahina badalne ki patti */}
      <div className="flex items-center justify-between gap-2">
        <button className={arrow} onClick={() => goMonth(-1)} disabled={!canPrev} aria-label={t.tracker.prevMonth}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="text-xl font-bold">
            {t.months[month - 1]} {year}
          </p>
          <span
            className={
              "mt-0.5 inline-block rounded-full px-3 py-0.5 text-xs font-bold " +
              (isCurrent ? "bg-[#052a1e] text-[#fffdf6]" : "bg-gold-soft text-ink")
            }
          >
            {isCurrent ? t.tracker.thisMonthBadge : t.tracker.pastMonthBadge}
          </span>
        </div>
        <button className={arrow} onClick={() => goMonth(1)} disabled={!canNext} aria-label={t.tracker.nextMonth}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      {/* Do dekhne ke tareeke */}
      <div className="grid grid-cols-2 gap-1 rounded-full border border-gold/40 bg-white p-1" role="tablist">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={
              "rounded-full px-3 text-sm font-bold transition-all duration-300 " +
              (view === id ? "bg-gradient-to-b from-[#12905a] to-emerald-main text-white shadow" : "text-ink/70")
            }
          >
            {label}
          </button>
        ))}
      </div>


      <div key={`${monthKey}-${members.length === 0 ? "none" : view}`} className="page-in">
        {members.length === 0 ? (
          <div className="rounded-2xl border border-gold/40 bg-white p-6 text-center">
            <p className="text-ink/80">{t.tracker.noMembers}</p>
            <Link replace to="/members" className="mt-3 inline-flex items-center rounded-xl bg-emerald-main px-5 font-bold text-white">
              {t.nav.members}
            </Link>
          </div>
        ) : view === "activity" ? (
          <ByActivity monthKey={monthKey} slots={slots} members={members} records={records} />
        ) : wide ? (
          <ByMember monthKey={monthKey} slots={slots} members={members} records={records} />
        ) : (
          <MemberCards monthKey={monthKey} slots={slots} members={members} records={records} />
        )}
      </div>
    </div>
  );
}

export type TrackerProps = {
  monthKey: string;
  slots: ReturnType<typeof getWeekSlots>;
  members: Member[];
  records: Map<string, MonthRecord>;
};
