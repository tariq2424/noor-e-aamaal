// "सेव हो गया" jaisa chhota hara sandesh.

export default function Notice({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p role="status" className="notice-in rounded-xl bg-emerald-soft p-3 font-bold text-emerald-main">
      {text}
    </p>
  );
}
