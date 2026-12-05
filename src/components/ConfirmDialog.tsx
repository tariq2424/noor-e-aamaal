// "Pakka?" poochhne wala dabba. Hatane jaise kaam se pehle use hota hai.

import { createPortal } from "react-dom";
import Button from "./Button";

interface Props {
  title: string;
  text: string;
  yesLabel: string;
  noLabel: string;
  onYes: () => void;
  onNo: () => void;
}

export default function ConfirmDialog({ title, text, yesLabel, noLabel, onYes, onNo }: Props) {
  // body mein lagate hain, taaki kisi card ki animation/transform ise apne andar na jakde
  return createPortal(
    <div className="dlg-back fixed inset-0 z-20 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="dlg-card w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-2 text-ink/80">{text}</p>
        <div className="mt-5 flex gap-3">
          <Button onClick={onNo} className="flex-1">
            {noLabel}
          </Button>
          <button onClick={onYes} className="flex-1 rounded-xl bg-red-700 px-4 font-bold text-white">
            {yesLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
