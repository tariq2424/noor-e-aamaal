// Report ka "kagaz": A4 lete hue (landscape) size ke fixed pages, bilkul app ki theme mein
// (hara header, sunehri line, jaali, 3D model). Yahi HTML tasveer aur PDF dono mein badla jaata hai,
// isliye Hindi/English dono bina bigde aate hain.
// Sab size pixel mein pakke hain (1123 x 794), screen ke size se isko koi matlab nahi.

import { Check, X } from "lucide-react";
import model from "../../assets/images/haramain-3d.webp";
import { jaaliStyle } from "../../components/pattern";
import { DEVELOPER_NAME, reportLink } from "../../config/app";
import type { Dictionary } from "../../i18n/hi";
import type { MonthSummary } from "../../domain/history";
import { countsOf, isDone, memberTotal } from "../../domain/tracker";
import type { Member, MonthRecord, WeekSlot } from "../../domain/types";
import { paginate } from "./layout";

export const SHEET_W = 1123;
export const SHEET_H = 794;

const GREEN_DARK = "#052a1e";
const GREEN = "#0b5d3b";
const GOLD = "#e2bf55";
const IVORY = "#fffdf6";
const LINE = "rgba(184,145,47,.38)";

export interface ReportData {
  t: Dictionary;
  monthLabel: string; // "January 2027"
  slots: WeekSlot[];
  members: Member[];
  records: Map<string, MonthRecord>;
  summary: MonthSummary;
  qr: string | null; // QR ki tasveer (data URL), link na ho to null
}

const RED = "#c0392b";

// Ho gaya: hara tick. Nahi hua: laal cross (report mein khaali nahi chhodte).
function Mark({ on, label, size }: { on: boolean; label: string; size: number }) {
  return (
    <div
      role="img"
      aria-label={label}
      style={{
        width: size,
        height: size,
        margin: "0 auto",
        borderRadius: Math.round(size * 0.27),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: on ? `2px solid ${GREEN_DARK}` : "2px solid #e7b4ae",
        background: on ? `linear-gradient(180deg, #12905a, ${GREEN})` : "#fdeceb",
        color: on ? "#fff" : RED,
      }}
    >
      {on ? <Check size={Math.round(size * 0.63)} strokeWidth={3.5} aria-hidden="true" /> : <X size={Math.round(size * 0.55)} strokeWidth={3.2} aria-hidden="true" />}
    </div>
  );
}

function Header({ data, first }: { data: ReportData; first: boolean }) {
  const { t, monthLabel } = data;
  return (
    <div
      style={{
        height: first ? 120 : 64,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: first ? "0 32px" : "0 32px",
        color: IVORY,
        borderBottom: `4px solid ${GOLD}`,
        backgroundImage: `linear-gradient(160deg, ${GREEN_DARK} 0%, ${GREEN} 70%, #0f7a4c 100%), ${jaaliStyle.backgroundImage}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18, minWidth: 0 }}>
        <img src={model} alt="" style={{ height: first ? 92 : 50, width: "auto", filter: "drop-shadow(0 5px 5px rgba(0,0,0,.45))" }} />
        <div>
          <div style={{ fontSize: first ? 32 : 22, fontWeight: 700, lineHeight: 1.15 }}>{t.appName}</div>
          <div style={{ fontSize: first ? 16 : 13, color: "#f3e8c8", marginTop: 2 }}>{t.report.title}</div>
        </div>
      </div>
      <div
        style={{
          background: `linear-gradient(180deg, #f1d57a, ${GOLD})`,
          color: GREEN_DARK,
          fontWeight: 700,
          fontSize: first ? 22 : 17,
          padding: first ? "8px 24px" : "5px 18px",
          borderRadius: 999,
          boxShadow: "0 3px 8px rgba(0,0,0,.3)",
        }}
      >
        {monthLabel}
      </div>
    </div>
  );
}

function Stats({ data }: { data: ReportData }) {
  const { t, summary: s } = data;
  const a = t.tracker.activities;
  const tiles = [
    { label: a.khamosh, value: `${s.khamosh.done}/${s.khamosh.of}` },
    { label: a.muzakra, value: `${s.muzakra.done}/${s.muzakra.of}` },
    { label: a.risala, value: `${s.risala.done}/${s.risala.of}` },
    { label: a.nekAmal, value: `${s.nekAmal.done}/${s.nekAmal.of}` },
  ];
  const tile = { flex: 1, minWidth: 0, background: "#fff", border: `1px solid ${LINE}`, borderRadius: 14, padding: "10px 14px", boxShadow: "0 2px 6px rgba(5,42,30,.08)" } as const;
  return (
    <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
      <div style={{ ...tile, flex: 1.15 }}>
        <div style={{ fontSize: 13, color: "#4b5b53" }}>{t.report.members}</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: GREEN, lineHeight: 1.2 }}>{s.members}</div>
      </div>
      <div style={{ ...tile, flex: 1.6, background: `linear-gradient(160deg, ${GREEN_DARK}, ${GREEN})`, color: IVORY, border: `1px solid ${GOLD}` }}>
        <div style={{ fontSize: 13, color: "#f3e8c8" }}>{t.report.progress}</div>
        <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2 }}>
          {s.percent}% <span style={{ fontSize: 13, fontWeight: 400, color: "#f3e8c8" }}>({s.done}/{s.of})</span>
        </div>
        <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,.2)", marginTop: 2 }}>
          <div style={{ height: 6, borderRadius: 3, width: `${s.percent}%`, background: GOLD }} />
        </div>
      </div>
      {tiles.map((x) => (
        <div key={x.label} style={tile}>
          <div style={{ fontSize: 13, color: "#4b5b53", lineHeight: 1.25 }}>{x.label}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: GREEN, lineHeight: 1.2 }}>{x.value}</div>
        </div>
      ))}
    </div>
  );
}

function Footer({ data, page, pages }: { data: ReportData; page: number; pages: number }) {
  const { t, qr } = data;
  return (
    <div
      style={{
        height: 64,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "0 32px",
        color: IVORY,
        borderTop: `3px solid ${GOLD}`,
        background: `linear-gradient(160deg, ${GREEN_DARK}, ${GREEN})`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
        {qr && (
          <>
            <img src={qr} alt="" style={{ width: 48, height: 48, background: "#fff", padding: 3, borderRadius: 6 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, color: "#f3e8c8" }}>{t.report.scan}</div>
              <div style={{ fontSize: 13, fontWeight: 700, overflowWrap: "anywhere" }}>{reportLink().replace(/^https?:\/\//, "")}</div>
            </div>
          </>
        )}
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontSize: 12, color: "#f3e8c8" }}>{t.report.developedBy}</div>
        <div style={{ fontSize: 14, fontWeight: 700 }}>{DEVELOPER_NAME}</div>
      </div>
      <div style={{ flexShrink: 0, fontSize: 12, color: "#f3e8c8", borderLeft: "1px solid rgba(255,255,255,.3)", paddingLeft: 16 }}>
        {t.report.page} {page} {t.report.of} {pages}
      </div>
    </div>
  );
}

export default function ReportSheet({ data }: { data: ReportData }) {
  const { t, slots, members, records } = data;
  const a = t.tracker.activities;
  const weeks = slots.map((s) => s.number);
  const pages = paginate(members);
  const th = { padding: "6px 4px", textAlign: "center" as const, fontWeight: 700, fontSize: 13, lineHeight: 1.2, background: GREEN_DARK, color: IVORY, borderRight: "1px solid rgba(255,255,255,.25)", borderBottom: "1px solid rgba(255,255,255,.25)" };
  const td = { borderRight: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, textAlign: "center" as const, background: "#fff", height: 48, padding: 0 };

  const totals = { khamosh: 0, nekAmal: 0, muzakra: weeks.map(() => 0), risala: weeks.map(() => 0), all: 0 };
  for (const m of members) {
    const r = records.get(m.id);
    if (isDone(r, "khamosh", 0)) totals.khamosh++;
    if (isDone(r, "nekAmal", 0)) totals.nekAmal++;
    weeks.forEach((w, i) => {
      if (isDone(r, "muzakra", w)) totals.muzakra[i]++;
      if (isDone(r, "risala", w)) totals.risala[i]++;
    });
    const c = countsOf(r, slots);
    totals.all += c.khamosh + c.nekAmal + c.muzakra + c.risala;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {pages.map((rows, pi) => {
        const first = pi === 0;
        const last = pi === pages.length - 1;
        // Jagah ke hisaab se line ki unchai: kam member ho to line lambi (page bhara dikhe), zyada ho to kam se kam 48.
        const avail = first ? 388 : 542;
        const rowH = Math.max(48, Math.min(110, Math.floor((avail - (last ? 48 : 0)) / Math.max(rows.length, 1))));
        const mk = Math.max(30, Math.min(38, rowH - 18));
        const tdr = { ...td, height: rowH };
        return (
          <div
            key={pi}
            data-report-page
            style={{
              width: SHEET_W,
              height: SHEET_H,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              background: IVORY,
              backgroundImage: jaaliStyle.backgroundImage,
              color: "#1f2d27",
              fontFamily: "inherit",
            }}
          >
            <Header data={data} first={first} />
            <div style={{ flex: 1, minHeight: 0, padding: "20px 28px 0" }}>
              {first && <Stats data={data} />}
              <div style={{ borderRadius: 14, overflow: "hidden", border: `1px solid ${LINE}`, boxShadow: "0 3px 10px rgba(5,42,30,.1)" }}>
                <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, tableLayout: "fixed" }}>
                  <colgroup>
                    <col />
                    <col style={{ width: 96 }} />
                    {weeks.map((w) => (
                      <col key={"m" + w} style={{ width: 44 }} />
                    ))}
                    {weeks.map((w) => (
                      <col key={"r" + w} style={{ width: 44 }} />
                    ))}
                    <col style={{ width: 96 }} />
                    <col style={{ width: 78 }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th rowSpan={2} style={{ ...th, textAlign: "left", paddingLeft: 14, fontSize: 14 }}>{t.tracker.member}</th>
                      <th rowSpan={2} style={th}>{a.khamosh}</th>
                      <th colSpan={weeks.length} style={th}>{a.muzakra}</th>
                      <th colSpan={weeks.length} style={th}>{a.risala}</th>
                      <th rowSpan={2} style={th}>{a.nekAmal}</th>
                      <th rowSpan={2} style={{ ...th, borderRight: "none" }}>{t.tracker.total}</th>
                    </tr>
                    <tr>
                      {[...weeks, ...weeks].map((w, i) => (
                        <th key={i} style={{ ...th, fontSize: 12, color: "#f3e8c8", padding: "3px 0" }}>{w}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((m) => {
                      const r = records.get(m.id);
                      const tot = memberTotal(r, slots);
                      return (
                        <tr key={m.id}>
                          <td style={{ ...tdr, textAlign: "left", padding: "0 10px 0 14px", fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>
                            <div style={{ maxHeight: 36, overflow: "hidden", overflowWrap: "anywhere" }}>{m.name}</div>
                          </td>
                          <td style={tdr}><Mark on={isDone(r, "khamosh", 0)} label={a.khamosh} size={mk} /></td>
                          {weeks.map((w) => (
                            <td key={"m" + w} style={tdr}><Mark on={isDone(r, "muzakra", w)} label={`${a.muzakra} ${w}`} size={mk} /></td>
                          ))}
                          {weeks.map((w) => (
                            <td key={"r" + w} style={tdr}><Mark on={isDone(r, "risala", w)} label={`${a.risala} ${w}`} size={mk} /></td>
                          ))}
                          <td style={tdr}><Mark on={isDone(r, "nekAmal", 0)} label={a.nekAmal} size={mk} /></td>
                          <td style={{ ...tdr, borderRight: "none", fontWeight: 700, color: GREEN, fontSize: 16 }}>{tot.done}/{tot.of}</td>
                        </tr>
                      );
                    })}
                    {last && (
                      <tr>
                        {(() => {
                          const tt = { ...td, background: "#e3efe8", color: GREEN, fontWeight: 700, fontSize: 15, borderBottom: "none" };
                          return (
                            <>
                              <td style={{ ...tt, textAlign: "left", paddingLeft: 14 }}>{t.tracker.total}</td>
                              <td style={tt}>{totals.khamosh}</td>
                              {totals.muzakra.map((n, i) => <td key={"m" + i} style={tt}>{n}</td>)}
                              {totals.risala.map((n, i) => <td key={"r" + i} style={tt}>{n}</td>)}
                              <td style={tt}>{totals.nekAmal}</td>
                              <td style={{ ...tt, borderRight: "none" }}>{totals.all}</td>
                            </>
                          );
                        })()}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div style={{ display: "flex", gap: 20, marginTop: 10, fontSize: 13, color: "#4b5b53", alignItems: "center" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Mark on size={20} label="" />{t.report.done}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Mark on={false} size={20} label="" />{t.report.notDone}</span>
              </div>
            </div>
            <Footer data={data} page={pi + 1} pages={pages.length} />
          </div>
        );
      })}
    </div>
  );
}
