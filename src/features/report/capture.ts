// report ko PNG / PDF me badalna. HTML hi capture hota hai, isliye Hindi sahi aata hai

import { toCanvas } from "html-to-image";
import { SHEET_H, SHEET_W } from "./ReportSheet";

const RATIO = 2; // 2246 x 1588 px, WhatsApp aur print ke liye saaf

function pageNodes(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-report-page]"));
}

async function pageCanvas(node: HTMLElement): Promise<HTMLCanvasElement> {
  return toCanvas(node, { pixelRatio: RATIO, width: SHEET_W, height: SHEET_H, backgroundColor: "#fffdf6", cacheBust: true });
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), type, quality));
}

// sab pages jodkar ek PNG
export async function makePng(root: HTMLElement): Promise<Blob> {
  const nodes = pageNodes(root);
  const out = document.createElement("canvas");
  out.width = SHEET_W * RATIO;
  out.height = SHEET_H * RATIO * nodes.length;
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("canvas");
  for (let i = 0; i < nodes.length; i++) {
    const c = await pageCanvas(nodes[i]);
    ctx.drawImage(c, 0, i * SHEET_H * RATIO);
    c.width = 0; // memory free
  }
  return toBlob(out, "image/png");
}

// har page A4 landscape
export async function makePdf(root: HTMLElement): Promise<Blob> {
  const { jsPDF } = await import("jspdf"); // jspdf bhaari hai, isliye zarurat par hi load
  const nodes = pageNodes(root);
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
  for (let i = 0; i < nodes.length; i++) {
    const c = await pageCanvas(nodes[i]);
    if (i > 0) pdf.addPage("a4", "landscape");
    pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 297, 210);
    c.width = 0;
  }
  return pdf.output("blob");
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// share (jahan browser kare)
export function canShareFile(file: File): boolean {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  return typeof nav.share === "function" && typeof nav.canShare === "function" && nav.canShare({ files: [file] });
}
