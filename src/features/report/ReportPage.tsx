// Report: mahine ka saar ek sundar kagaz ki tarah dikhta hai. Wahan se tasveer (PNG), PDF save ya share kar sakte hain.
// Ek chhota preview dikhta hai (screen ke hisaab se chhota), asli saaf copy parde ke peeche alag banti hai.

import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, FileDown, Image as ImageIcon, Share2 } from "lucide-react";
import QRCode from "qrcode";
import { db } from "../../db/db";
import { useI18n } from "../../i18n";
import { reportLink, START_MONTH } from "../../config/app";
import { getWeekSlots, parseMonthKey, trackingMonthKey } from "../../domain/calendar";
import { membersForMonth, monthSummary } from "../../domain/history";
import type { Member, MonthRecord } from "../../domain/types";
import PageTitle from "../../components/PageTitle";
import ReportSheet, { SHEET_H, SHEET_W, type ReportData } from "./ReportSheet";
import { paginate } from "./layout";
import { canShareFile, download, makePdf, makePng } from "./capture";

export default function ReportPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const currentKey = trackingMonthKey(START_MONTH);
  const asked = params.get("month");
  const monthKey = asked && /^\d{4}-\d{2}$/.test(asked) && asked >= START_MONTH && asked <= currentKey ? asked : currentKey;
  const { year, month } = parseMonthKey(monthKey);
  const slots = useMemo(() => getWeekSlots(monthKey), [monthKey]);

  const allMembers = useLiveQuery(() => db.members.toArray(), [], [] as Member[]);
  const rows = useLiveQuery(() => db.records.where("monthKey").equals(monthKey).toArray(), [monthKey], [] as MonthRecord[]);
  const records = useMemo(() => new Map(rows.map((r) => [r.memberId, r])), [rows]);
  const members = useMemo(
    () => membersForMonth(allMembers, rows, monthKey, currentKey, slots).sort((a, b) => a.name.localeCompare(b.name)),
    [allMembers, rows, monthKey, currentKey, slots],
  );

  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    const link = reportLink();
    if (!link) return;
    QRCode.toDataURL(link, { margin: 0, width: 240, color: { dark: "#052a1e", light: "#ffffff" } })
      .then(setQr)
      .catch(() => setQr(null));
  }, []);

  const data: ReportData = {
    t,
    monthLabel: `${t.months[month - 1]} ${year}`,
    slots,
    members,
    records,
    summary: monthSummary(members, rows, slots),
    qr,
  };

  // Preview ko screen ki chaudai mein fit karna.
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.3);
  useEffect(() => {
    const el = box;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / SHEET_W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [box]);

  const captureRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<"" | "png" | "pdf" | "share">("");
  const [failed, setFailed] = useState(false);
  const pageCount = paginate(members).length;
  const baseName = `Noor-e-Aamaal ${t.months[month - 1]} ${year}`.replace(/[^\p{L}\p{N} ._-]/gu, "");

  async function run(kind: "png" | "pdf" | "share") {
    if (!captureRef.current || busy) return;
    setBusy(kind);
    setFailed(false);
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      if (kind === "pdf") {
        download(await makePdf(captureRef.current), `${baseName}.pdf`);
      } else {
        const blob = await makePng(captureRef.current);
        if (kind === "png") {
          download(blob, `${baseName}.png`);
        } else {
          const file = new File([blob], `${baseName}.png`, { type: "image/png" });
          if (canShareFile(file)) await navigator.share({ files: [file], title: baseName });
          else download(blob, `${baseName}.png`);
        }
      }
    } catch (e) {
      // Share band karne par AbortError aata hai, wo galti nahi hai.
      if (!(e instanceof DOMException && e.name === "AbortError")) setFailed(true);
    } finally {
      setBusy("");
    }
  }

  const btn =
    "flex min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-center font-bold transition-all duration-150 active:scale-95 disabled:opacity-60";
  const label = (k: typeof busy, text: string) => (busy === k ? t.report.preparing : text);

  return (
    <div className="space-y-4">
      <PageTitle>{t.report.title}</PageTitle>
      <Link replace to={monthKey === currentKey ? "/tracker" : `/tracker?month=${monthKey}`} className="inline-flex items-center gap-1 text-sm font-bold text-emerald-main">
        <ArrowLeft size={18} aria-hidden="true" />
        {t.report.back}
      </Link>

      {members.length === 0 ? (
        <p className="rounded-2xl border border-gold/40 bg-white p-6 text-center">{t.report.noMembers}</p>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-2">
            <button className={btn + " bg-gradient-to-b from-[#12905a] to-emerald-main text-white shadow"} disabled={!!busy} onClick={() => run("png")}>
              <ImageIcon size={20} aria-hidden="true" />
              <span className="min-w-0 break-words">{label("png", t.report.saveImage)}</span>
            </button>
            <button className={btn + " bg-[#052a1e] text-[#fffdf6] shadow"} disabled={!!busy} onClick={() => run("pdf")}>
              <FileDown size={20} aria-hidden="true" />
              <span className="min-w-0 break-words">{label("pdf", t.report.savePdf)}</span>
            </button>
            <button className={btn + " border border-gold/60 bg-white text-emerald-main"} disabled={!!busy} onClick={() => run("share")}>
              <Share2 size={20} aria-hidden="true" />
              <span className="min-w-0 break-words">{label("share", t.report.share)}</span>
            </button>
          </div>
          {failed && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{t.report.failed}</p>}


          {/* Preview: asli kagaz chhota karke dikhaya jaata hai */}
          <div ref={setBox} className="w-full overflow-hidden rounded-xl border border-gold/40 shadow-md shadow-[#052a1e]/10">
            <div style={{ width: SHEET_W * scale, height: SHEET_H * pageCount * scale }}>
              <div style={{ width: SHEET_W, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
                <ReportSheet data={data} />
              </div>
            </div>
          </div>

          {/* Saaf copy, screen se bahar: tasveer/PDF isi se banti hai */}
          <div aria-hidden="true" style={{ position: "fixed", left: -20000, top: 0, width: SHEET_W, pointerEvents: "none" }}>
            <div ref={captureRef}>
              <ReportSheet data={data} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
