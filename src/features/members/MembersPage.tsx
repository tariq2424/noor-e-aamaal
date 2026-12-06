// Members: jodna, naam badalna, faal/ghair-faal karna, hatana, aur naam se talash.

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { db } from "../../db/db";
import { deleteMember, setMemberActive } from "../../db/members";
import Button from "../../components/Button";
import Avatar from "../../components/Avatar";
import Card from "../../components/Card";
import ConfirmDialog from "../../components/ConfirmDialog";
import DomeEmblem from "../../components/DomeEmblem";
import Notice from "../../components/Notice";
import PageTitle from "../../components/PageTitle";
import StatusChip from "../../components/StatusChip";
import MemberForm from "./MemberForm";
import { usePreview } from "../profile/PreviewContext";
import { useI18n } from "../../i18n";
import type { Member } from "../../domain/types";

type FormState = { mode: "closed" } | { mode: "add" } | { mode: "edit"; member: Member };

export default function MembersPage() {
  const { t } = useI18n();
  const { guard } = usePreview();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<FormState>({ mode: "closed" });
  const [toDelete, setToDelete] = useState<Member | null>(null);
  const [message, setMessage] = useState("");

  const members = useLiveQuery(() => db.members.orderBy("name").toArray(), [], [] as Member[]);

  const shown = members.filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase()));

  function flash(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2500);
  }

  async function confirmDelete() {
    if (!toDelete) return;
    await deleteMember(toDelete.id);
    setToDelete(null);
    flash(t.members.deleted);
  }

  return (
    <div className="space-y-4">
      <PageTitle>{t.members.title}</PageTitle>
      <Button
        variant="primary"
        className="w-full py-3"
        icon={<Plus size={20} aria-hidden="true" />}
        onClick={() => guard() && setForm({ mode: "add" })}
      >
        {t.members.add}
      </Button>

      {form.mode !== "closed" && (
        <MemberForm
          member={form.mode === "edit" ? form.member : undefined}
          onDone={() => {
            setForm({ mode: "closed" });
            flash(t.members.saved);
          }}
          onCancel={() => setForm({ mode: "closed" })}
        />
      )}

      {members.length > 0 && (
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: t.members.total, value: members.length, style: "text-ink" },
            { label: t.members.active, value: members.filter((m) => m.active).length, style: "text-emerald-main" },
            { label: t.members.inactive, value: members.filter((m) => !m.active).length, style: "text-ink/60" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-gold/40 bg-white px-2 py-2 shadow-sm">
              <p className={"text-2xl font-bold " + s.style}>{s.value}</p>
              <p className="text-xs text-ink/70">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <label className="flex items-center gap-2 rounded-xl border border-gold/40 bg-white px-3 shadow-sm">
        <Search size={20} aria-hidden="true" className="text-ink/50" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.members.search}
          className="min-h-12 flex-1 bg-transparent outline-none"
        />
      </label>

      <Notice text={message} />

      {members.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-10 text-center text-ink/70">
          <DomeEmblem size={56} />
          <p>{t.members.empty}</p>
        </div>
      )}
      {members.length > 0 && shown.length === 0 && <p className="py-6 text-center text-ink/70">{t.members.noResult}</p>}

      <ul className="stagger grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
        {shown.map((m) => (
          <li key={m.id} className="min-w-0">
            <Card className={"border-l-4 " + (m.active ? "border-l-emerald-main" : "border-l-gray-300")}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={m.name} />
                <div className="min-w-0">
                  <p className="break-words text-lg font-bold leading-tight">
                    {m.name}
                    {m.isSelf && <span className="ml-2 inline-block rounded-full bg-gold-soft px-2 py-0.5 align-middle text-xs font-bold text-emerald-deep">{t.profile.you}</span>}
                  </p>
                  {m.notes && <p className="break-words text-sm text-ink/70">{m.notes}</p>}
                </div>
              </div>
              <StatusChip on={m.active} label={m.active ? t.members.active : t.members.inactive} />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button icon={<Pencil size={18} aria-hidden="true" />} onClick={() => setForm({ mode: "edit", member: m })}>
                {t.members.edit}
              </Button>
              <Button onClick={() => setMemberActive(m.id, !m.active)}>
                {m.active ? t.members.makeInactive : t.members.makeActive}
              </Button>
              {!m.isSelf && (
                <Button variant="danger" className="col-span-2" icon={<Trash2 size={18} aria-hidden="true" />} onClick={() => setToDelete(m)}>
                  {t.members.delete}
                </Button>
              )}
            </div>
            </Card>
          </li>
        ))}
      </ul>

      {toDelete && (
        <ConfirmDialog
          title={t.members.deleteTitle}
          text={`${toDelete.name}: ${t.members.deleteText}`}
          yesLabel={t.members.deleteYes}
          noLabel={t.members.cancel}
          onYes={confirmDelete}
          onNo={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
