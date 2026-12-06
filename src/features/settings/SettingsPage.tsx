import { useRef, useState, type ReactNode } from "react";
import { DatabaseBackup, Download, Info, Languages, Sparkles } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../db/db";
import { removeProfile, updateProfile, CITY_MAX, NAME_MAX } from "../../db/profile";
import Avatar from "../../components/Avatar";
import { usePreview } from "../profile/PreviewContext";
import { useI18n, type Language } from "../../i18n";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Switch from "../../components/Switch";
import PageTitle from "../../components/PageTitle";
import { isIntroOn, setIntroOn } from "../../config/intro";
import model from "../../assets/images/haramain-3d.webp";
import { APP_VERSION, DEVELOPER_NAME } from "../../config/app";
import Notice from "../../components/Notice";
import ConfirmDialog from "../../components/ConfirmDialog";
import { createBackup, readFile, restoreBackup, lastBackupAt, markBackupDone } from "../../db/backup";
import { backupFileName, daysSince, type BackupFile } from "../../domain/backup";
import { canShareFile, download } from "../report/capture";

const languages: { code: Language; label: string }[] = [
  { code: "hi", label: "हिन्दी" },
  { code: "en", label: "English" },
];

// Card ka title: gol sunehri icon ke saath
function Heading({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 font-bold">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-soft text-emerald-main">{icon}</span>
      {children}
    </h3>
  );
}

export default function SettingsPage() {
  const { t, language, setLanguage } = useI18n();
  const s = t.settings;
  const { guard } = usePreview();
  const [intro, setIntro] = useState(isIntroOn);

  // Profile card: naam/shehar badalna (member ka naam bhi saath badalta hai)
  const me = useLiveQuery(() => db.members.filter((m) => m.isSelf === true).first());
  const [editing, setEditing] = useState(false);
  const [askRemove, setAskRemove] = useState(false);
  const [pName, setPName] = useState("");
  const [pCity, setPCity] = useState("");
  const [pErr, setPErr] = useState("");

  function startEdit() {
    setPName(me?.name ?? "");
    setPCity(me?.city ?? "");
    setPErr("");
    setEditing(true);
  }

  async function saveProfile() {
    if (!pName.trim()) {
      setPErr(t.members.nameRequired);
      return;
    }
    await updateProfile(pName, pCity);
    setEditing(false);
  }

  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState("");
  const [last, setLast] = useState(lastBackupAt);
  // Share ka button tab dikhao jab browser file share kar sake
  const [canShare] = useState(() => {
    try {
      // share menu sirf phone/tablet par; computer par seedha file download hoti hai
      if (!/android|iphone|ipad|ipod/i.test(navigator.userAgent)) return false;
      return canShareFile(new File(["{}"], "a.json", { type: "application/json" }));
    } catch {
      return false;
    }
  });

  async function makeFile() {
    const data = await createBackup();
    const name = backupFileName();
    return { file: new File([JSON.stringify(data)], name, { type: "application/json" }), name };
  }

  // Phone par share menu (WhatsApp, Drive...) khulta hai; computer par file seedha download hoti hai.
  async function backUp() {
    if (!guard()) return;
    setBad("");
    const { file, name } = await makeFile();
    try {
      if (canShare) await navigator.share({ files: [file], title: name });
      else download(file, name);
    } catch {
      return; // share menu band kar diya
    }
    markBackupDone();
    setLast(lastBackupAt());
    setMsg(s.backupSaved);
  }

  async function pick(file?: File) {
    setMsg("");
    setBad("");
    if (!file) return;
    const r = await readFile(file);
    if (r.ok) setPending(r.data);
    else setBad({ notJson: s.badNotJson, wrongFile: s.badWrongFile, newer: s.badNewer, damaged: s.badDamaged }[r.reason]);
  }

  async function confirmRestore() {
    if (!pending) return;
    await restoreBackup(pending);
    setPending(null);
    setMsg(s.restoreDone);
  }

  const days = daysSince(last);
  const lastText = days === null ? s.backupNever : days === 0 ? s.backupToday : `${days} ${s.backupDaysAgo}`;

  function toggleIntro() {
    setIntroOn(!intro);
    setIntro(!intro);
  }

  return (
    <div className="space-y-4">
      <PageTitle>{s.title}</PageTitle>

      {me && (
        <Card>
          {!editing ? (
            <>
            <div className="flex items-center gap-3">
              <Avatar name={me.name} />
              <div className="min-w-0 flex-1">
                <p className="break-words text-lg font-bold leading-tight">{me.name}</p>
                {me.city && <p className="break-words text-sm text-ink/70">{me.city}</p>}
              </div>
              <Button className="shrink-0" onClick={startEdit}>
                {t.profile.edit}
              </Button>
            </div>
            <button onClick={() => setAskRemove(true)} className="mt-3 min-h-10 w-full rounded-xl border border-red-200 px-3 text-sm font-bold text-red-700 active:bg-red-50">
              {t.profile.remove}
            </button>
            </>
          ) : (
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 block font-bold">{t.profile.name}</span>
                <input value={pName} maxLength={NAME_MAX} onChange={(e) => setPName(e.target.value)} className="min-h-12 w-full rounded-xl border border-ink/20 bg-white px-3 outline-none focus:border-emerald-main" />
              </label>
              <label className="block">
                <span className="mb-1 block font-bold">{t.profile.city}</span>
                <input value={pCity} maxLength={CITY_MAX} onChange={(e) => setPCity(e.target.value)} className="min-h-12 w-full rounded-xl border border-ink/20 bg-white px-3 outline-none focus:border-emerald-main" />
              </label>
              {pErr && <p role="alert" className="font-bold text-red-700">{pErr}</p>}
              <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-3">
                <Button onClick={() => setEditing(false)}>{t.members.cancel}</Button>
                <Button variant="primary" onClick={saveProfile}>{t.profile.save}</Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <Card>
        <div className="mb-3">
          <Heading icon={<Languages size={18} aria-hidden="true" />}>{s.language}</Heading>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {languages.map(({ code, label }) => (
            <Button
              key={code}
              variant={language === code ? "primary" : "secondary"}
              onClick={() => setLanguage(code)}
              aria-pressed={language === code}
            >
              {label}
            </Button>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div>
            <Heading icon={<Sparkles size={18} aria-hidden="true" />}>{s.intro_}</Heading>
          </div>
          <Switch on={intro} onChange={toggleIntro} label={s.intro_} />
        </div>
      </Card>

      <Card>
        <div className="mb-1">
          <Heading icon={<DatabaseBackup size={18} aria-hidden="true" />}>{s.backupTitle}</Heading>
        </div>
        <p className="mt-2 text-sm">
          <span className="text-ink/60">{s.backupLast}: </span>
          <span className="font-bold" data-testid="last-backup">{lastText}</span>
        </p>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3">
          <Button variant="primary" className="min-h-[48px] py-2" icon={<Download size={18} aria-hidden="true" />} onClick={backUp}>
            {s.backupNow}
          </Button>
          <Button className="min-h-[48px] py-2" onClick={() => fileRef.current?.click()}>
            {s.backupRestore}
          </Button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" data-testid="restore-input"
            onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        <div className="mt-3 space-y-2">
          <Notice text={msg} />
          {bad && <p role="alert" className="break-words rounded-xl bg-red-50 p-3 font-bold text-red-700">{bad}</p>}
        </div>
      </Card>

      {askRemove && (
        <ConfirmDialog
          title={t.profile.removeTitle}
          text={t.profile.removeText}
          yesLabel={t.profile.remove}
          noLabel={t.members.cancel}
          onYes={() => {
            setAskRemove(false);
            void removeProfile();
          }}
          onNo={() => setAskRemove(false)}
        />
      )}

      {pending && (
        <ConfirmDialog
          title={s.restoreTitle}
          text={`${s.restoreText} ${s.restoreCounts}: ${pending.members.length} ${s.restoreMembers}, ${pending.records.length} ${s.restoreRecords}.`}
          yesLabel={s.restoreYes}
          noLabel={t.members.cancel}
          onYes={() => void confirmRestore()}
          onNo={() => setPending(null)}
        />
      )}

      <section className="flex items-center gap-4 overflow-hidden rounded-2xl border-b-4 border-[#e2bf55] bg-gradient-to-br from-[#052a1e] via-emerald-deep to-[#0f7a4c] p-4 text-white shadow-lg shadow-[#052a1e]/30">
        <img src={model} alt="" className="h-20 w-auto" style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,.5))" }} />
        <div>
          <p className="text-xl font-bold text-[#fffdf6]">{t.appName}</p>
          <p className="text-sm text-gold-soft">{t.subtitle}</p>
          <p className="mt-1 text-xs text-white/70">
            {s.version} {APP_VERSION}
          </p>
        </div>
      </section>

      <Card>
        <div className="mb-2">
          <Heading icon={<Info size={18} aria-hidden="true" />}>{s.about}</Heading>
        </div>
        <p className="text-ink/80">{s.intro}</p>

        <h4 className="mb-1 mt-4 font-bold text-emerald-main">{s.amalTitle}</h4>
        <ul className="list-disc space-y-1 pl-5">
          {s.amal.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <h4 className="mb-1 mt-4 font-bold text-emerald-main">{s.rulesTitle}</h4>
        <ul className="list-disc space-y-1 pl-5">
          {s.rules.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1 border-t border-gold/30 pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/60">{s.version}</dt>
            <dd className="font-bold">
              {t.appName} {APP_VERSION}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink/60">{s.developedBy}</dt>
            <dd className="text-right font-bold">{DEVELOPER_NAME}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
