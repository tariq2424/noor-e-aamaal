// Pehli baar (intro ke baad): zimmedar apna naam aur shehar likhti hain. Wo apne aap member bhi ban jaati hain.
// Agar pehle se members hain (jaise test ke waqt khud ko jod liya tha), to list se apna naam chun sakti hain,
// taaki koi member do baar na bane.

import { useState, type FormEvent } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../db/db";
import { adoptProfile, createProfile, CITY_MAX, NAME_MAX } from "../../db/profile";
import { useI18n } from "../../i18n";
import Button from "../../components/Button";
import model from "../../assets/images/haramain-3d.webp";
import { jaaliStyle } from "../../components/pattern";
import type { Member } from "../../domain/types";

export default function ProfileSetup({ onSkip }: { onSkip: () => void }) {
  const { t } = useI18n();
  const p = t.profile;
  const members = useLiveQuery(() => db.members.orderBy("name").toArray(), [], [] as Member[]);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  function pick(m: Member) {
    if (pickedId === m.id) {
      setPickedId(null);
      return;
    }
    setPickedId(m.id);
    setName(m.name);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.members.nameRequired);
      return;
    }
    if (pickedId) await adoptProfile(pickedId, name, city);
    else await createProfile(name, city);
    // Ab App ka gate (profile maujood hai) apne aap Home dikha dega.
  }

  const inputClass = "min-h-12 w-full rounded-xl border border-ink/20 bg-white px-3 outline-none focus:border-emerald-main";

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-8"
      style={{ ...jaaliStyle, backgroundImage: "linear-gradient(160deg, #052a1e 0%, #0b5d3b 70%, #0f7a4c 100%), " + jaaliStyle.backgroundImage }}
    >
      <div className="w-full max-w-md">
        <img src={model} alt="" className="mx-auto mb-2 h-24 w-auto drop-shadow-xl" />
        <p className="text-center text-sm text-gold-soft">{t.salam}</p>
        <h1 className="mb-4 text-center text-2xl font-bold text-[#fffdf6]">{t.appName}</h1>

        <form onSubmit={submit} className="space-y-3 rounded-2xl border-b-4 border-[#e2bf55] bg-[#fffdf6] p-5 shadow-xl shadow-black/30">
          <h2 className="text-lg font-bold text-emerald-deep">{p.title}</h2>

          {members.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-bold">{p.pick}</p>
              <div className="flex flex-wrap gap-2">
                {members.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={pickedId === m.id}
                    onClick={() => pick(m)}
                    className={
                      "min-h-10 max-w-full break-words rounded-full border-2 px-4 text-sm font-bold transition-colors " +
                      (pickedId === m.id ? "border-emerald-main bg-emerald-main text-white" : "border-ink/20 bg-white text-ink")
                    }
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="block">
            <span className="mb-1 block font-bold">{p.name}</span>
            <input value={name} maxLength={NAME_MAX} onChange={(e) => { setName(e.target.value); setError(""); }} className={inputClass} autoComplete="name" />
          </label>
          <label className="block">
            <span className="mb-1 block font-bold">{p.city}</span>
            <input value={city} maxLength={CITY_MAX} onChange={(e) => setCity(e.target.value)} className={inputClass} autoComplete="address-level2" />
          </label>
          {error && <p role="alert" className="font-bold text-red-700">{error}</p>}
          <Button type="submit" variant="primary" className="min-h-[48px] w-full py-3">
            {p.cont}
          </Button>
          <Button type="button" className="min-h-[48px] w-full py-3" onClick={onSkip}>
            {p.skip}
          </Button>
        </form>
      </div>
    </div>
  );
}
