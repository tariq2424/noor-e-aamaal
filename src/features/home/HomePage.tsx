// Home: is mahine ka haal ek nazar mein. Hafte aur tareekhein calendar se aati hain,
// ginti members aur tracker ke records se.

import { useMemo } from "react";
import { Link } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { CalendarDays, ClipboardCheck, Plus, Users, UserX } from "lucide-react";
import { db } from "../../db/db";
import { useI18n } from "../../i18n";
import Card from "../../components/Card";
import DomeEmblem from "../../components/DomeEmblem";
import { usePreview } from "../profile/PreviewContext";
import { currentMonthKey, daysInMonth, getWeekSlots, parseMonthKey, todayString, trackingMonthKey } from "../../domain/calendar";
import { ACTIVITIES, doneByMembers, isWeekly, memberTotal } from "../../domain/tracker";
import { START_MONTH } from "../../config/app";
import type { Member, MonthRecord } from "../../domain/types";

// "2027-01-30" -> "30"
const dayOf = (date: string) => Number(date.slice(8));

export default function HomePage() {
  const { t } = useI18n();
  const { preview, startProfile } = usePreview();
  const monthKey = trackingMonthKey(START_MONTH);
  const { year, month } = parseMonthKey(monthKey);
  const slots = getWeekSlots(monthKey);
  const lastDay = daysInMonth(year, month);
  const monthName = t.months[month - 1];

  const today = new Date();
  const todayStr = todayString(today);
  const isThisMonth = currentMonthKey(today) === monthKey;
  const currentWeek = slots.find((s) => todayStr >= s.start && todayStr <= s.end)?.number;
  const daysLeft = lastDay - today.getDate();

  // undefined = abhi padh rahe hain (tab tak kuch nahi dikhate, taaki khaali Home ek pal ke liye na chamke)
  const loadedMembers = useLiveQuery(() => db.members.toArray());
  const members: Member[] = loadedMembers ?? [];
  const rows = useLiveQuery(() => db.records.where("monthKey").equals(monthKey).toArray(), [monthKey], [] as MonthRecord[]);

  const active = members.filter((m) => m.active);
  const inactiveCount = members.length - active.length;

  // Poore mahine ki ginti: active members ne kitne kaam kiye, kitne hone the.
  const progress = useMemo(() => {
    const byMember = new Map(rows.map((r) => [r.memberId, r]));
    let done = 0;
    let of = 0;
    for (const m of active) {
      const tot = memberTotal(byMember.get(m.id), slots);
      done += tot.done;
      of += tot.of;
    }
    return { done, of, percent: of ? Math.round((done / of) * 100) : 0 };
  }, [active, rows, slots]);

  // Status ki chaar line. Weekly amal ke liye aaj ka hafta (mahina shuru na hua ho to hafta 1).
  const statusRows = useMemo(() => {
    const byMember = new Map(rows.map((r) => [r.memberId, r]));
    const ids = active.map((m) => m.id);
    return ACTIVITIES.map((activity) => {
      const week = isWeekly(activity) ? (isThisMonth ? currentWeek ?? 1 : 1) : 0;
      return { activity, week, done: doneByMembers(byMember, ids, activity, week), of: ids.length };
    });
  }, [active, rows, isThisMonth, currentWeek]);

  if (loadedMembers === undefined) return null;
  const empty = members.length === 0;

  return (
    <div className="stagger grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
    {/* Mahine ka bada card: naam, din, hafte, ginti ki patti */}
    <div className="space-y-4 lg:col-start-1 lg:row-start-1">
    <section className="relative overflow-hidden rounded-2xl border-b-4 border-[#e2bf55] bg-gradient-to-br from-[#052a1e] via-emerald-deep to-[#0f7a4c] p-5 text-white shadow-lg shadow-[#052a1e]/30">
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#e2bf55]/20" />
      <p className="relative text-sm text-gold-soft">{t.home.thisMonth}</p>
      <p className="relative text-3xl font-bold">
        {monthName} {year}
      </p>
      <p className="relative mt-1 text-white/80">
        {lastDay} {t.home.days} · {slots.length} {t.home.weeksCount}
        {isThisMonth && ` · ${daysLeft} ${t.home.daysLeft}`}
      </p>

      {!empty && (
      <div className="relative mt-4">
        <div className="mb-1 flex items-end justify-between text-sm">
          <span className="text-gold-soft">{t.home.progress}</span>
          <span className="font-bold">{progress.percent}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#12c27a] to-[#e2bf55] transition-[width] duration-700 ease-out"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-white/70">
          {progress.done} / {progress.of} {t.home.marked}
        </p>
      </div>
      )}
    </section>

    {empty ? (
      <Card className="flex flex-col items-center gap-3 py-6 text-center">
        <DomeEmblem size={52} />
        <p className="text-lg font-bold">{t.members.empty}</p>
        {preview ? (
          <button onClick={startProfile} className="min-h-12 w-full rounded-xl bg-emerald-main px-4 font-bold text-white shadow-md shadow-emerald-main/30 active:scale-[0.98]">
            {t.profile.create}
          </button>
        ) : (
          <Link replace to="/members" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-main px-4 font-bold text-white shadow-md shadow-emerald-main/30 active:scale-[0.98]">
            <Plus size={20} aria-hidden="true" />
            {t.members.add}
          </Link>
        )}
      </Card>
    ) : (
      <>
    {/* Members ki ginti */}
    <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-3">
      <Card>
        <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-soft text-emerald-main">
          <Users size={22} aria-hidden="true" />
        </span>
        <p className="text-4xl font-bold text-emerald-main">{active.length}</p>
        <p className="text-sm text-ink/70 [overflow-wrap:anywhere]">{t.home.activeMembers}</p>
      </Card>
      <Card>
        <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-ink/60">
          <UserX size={22} aria-hidden="true" />
        </span>
        <p className="text-4xl font-bold text-ink/70">{inactiveCount}</p>
        <p className="text-sm text-ink/70 [overflow-wrap:anywhere]">{t.home.inactiveMembers}</p>
      </Card>
    </div>

      </>
    )}
    </div>

    {empty ? (
      <Card className="lg:col-span-2 lg:row-start-3">
        <h2 className="mb-3 flex items-center gap-2 font-bold">
          <ClipboardCheck size={20} className="text-emerald-main" aria-hidden="true" />
          {t.settings.amalTitle}
        </h2>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 lg:grid-cols-2">
          {ACTIVITIES.map((a) => (
            <li key={a} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-gold/30 bg-gold-soft/40 px-3 py-3">
              <span className="min-w-0 break-words font-bold">{t.tracker.activities[a]}</span>
              <span className="rounded-full bg-emerald-soft px-3 py-0.5 text-xs font-bold text-emerald-deep">
                {isWeekly(a) ? t.tracker.weekly : t.tracker.monthly}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    ) : (
    <>
    {/* Chaaron amal ka haal: monthly ka poore mahine ka, weekly ka aaj ke hafte ka. Dabane par Tracker khulta hai. */}
    <Card className="lg:col-span-2 lg:row-start-3">
      <h2 className="mb-3 flex items-center gap-2 font-bold">
        <ClipboardCheck size={20} className="text-emerald-main" aria-hidden="true" />
        {t.home.statusTitle}
      </h2>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-2 lg:grid-cols-2">
        {statusRows.map((r) => (
          <li key={r.activity}>
            <Link replace to="/tracker" className="block rounded-xl px-1 py-1 transition-colors active:bg-emerald-soft">
              <div className="flex items-end justify-between gap-2 text-sm">
                <span className="min-w-0 break-words font-bold">
                  {t.tracker.activities[r.activity]}
                  {r.week > 0 && <span className="font-normal text-ink/60"> · {t.tracker.week} {r.week}</span>}
                </span>
                <span className="shrink-0 font-bold text-emerald-main">
                  {r.done}/{r.of}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-emerald-soft">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#12905a] to-[#e2bf55] transition-[width] duration-500 ease-out"
                  style={{ width: `${r.of ? Math.round((r.done / r.of) * 100) : 0}%` }}
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
    </>
    )}
    <Card className="lg:col-start-2 lg:row-start-1 lg:h-full">
      <h2 className="mb-3 flex items-center gap-2 font-bold">
        <CalendarDays size={20} className="text-emerald-main" aria-hidden="true" />
        {t.home.weeksTitle}
      </h2>
      <ul className="space-y-1">
        {slots.map((slot) => {
          const now = isThisMonth && slot.number === currentWeek;
          return (
            <li
              key={slot.number}
              className={
                "flex flex-wrap items-center justify-between gap-x-2 rounded-xl px-3 py-2 " +
                (now ? "border border-[#e2bf55] bg-gold-soft/70" : "")
              }
            >
              <span className="flex items-center gap-2 font-bold text-emerald-main">
                {t.home.week} {slot.number}
                {now && <span className="rounded-full bg-[#052a1e] px-2 py-0.5 text-xs font-bold text-[#fffdf6]">{t.home.thisWeek}</span>}
              </span>
              <span className="text-right">
                {dayOf(slot.start)} {monthName} {t.home.to} {dayOf(slot.end)} {monthName}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>

    </div>
  );
}
