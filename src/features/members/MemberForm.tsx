// Nayi member jodne ya purani ka naam/note badalne ka chhota form.

import { useState, type FormEvent } from "react";
import { addMember, updateMember } from "../../db/members";
import Button from "../../components/Button";
import { useI18n } from "../../i18n";
import type { Member } from "../../domain/types";

interface Props {
  member?: Member; // diya ho to "badalna", nahi to "jodna"
  onDone: () => void;
  onCancel: () => void;
}

export default function MemberForm({ member, onDone, onCancel }: Props) {
  const { t } = useI18n();
  const [name, setName] = useState(member?.name ?? "");
  const [notes, setNotes] = useState(member?.notes ?? "");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.members.nameRequired);
      return;
    }
    if (member) await updateMember(member.id, name, notes);
    else await addMember(name, notes);
    onDone();
  }

  const inputClass = "min-h-12 w-full rounded-xl border border-ink/20 bg-white px-3 outline-none focus:border-emerald-main";

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-emerald-main/40 bg-emerald-soft p-4">
      <label className="block">
        <span className="mb-1 block font-bold">{t.members.name}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} autoFocus />
      </label>
      <label className="block">
        <span className="mb-1 block font-bold">{t.members.notes}</span>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
      </label>
      {error && <p className="font-bold text-red-700">{error}</p>}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-3">
        <Button onClick={onCancel} className="flex-1">
          {t.members.cancel}
        </Button>
        <Button type="submit" variant="primary" className="flex-1">
          {t.members.save}
        </Button>
      </div>
    </form>
  );
}
