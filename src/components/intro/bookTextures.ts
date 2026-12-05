// Kitaab ki saari "khaal" aur kagaz canvas par banaye jaate hain (koi bahar ki image nahi, offline).
// Cover ke beech mein tumhara 3D logo lagta hai, bilkul tumhari band kitaab jaisa.

const GOLD = "#e2bf55";
const GOLD_D = "#a97f22";
const GOLD_L = "#fff0b0";

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function goldGradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, GOLD_L);
  g.addColorStop(0.45, GOLD);
  g.addColorStop(1, GOLD_D);
  return g;
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, n: number) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.62;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}

// Mehraab (nukila darwaza) ka aakaar
function arch(ctx: CanvasRenderingContext2D, cx: number, top: number, bottom: number, halfW: number) {
  const mid = top + (bottom - top) * 0.34;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, bottom);
  ctx.lineTo(cx - halfW, mid + 40);
  ctx.bezierCurveTo(cx - halfW, mid - 20, cx - halfW * 0.35, mid - 50, cx - halfW * 0.12, top + 70);
  ctx.quadraticCurveTo(cx, top - 10, cx + halfW * 0.12, top + 70);
  ctx.bezierCurveTo(cx + halfW * 0.35, mid - 50, cx + halfW, mid - 20, cx + halfW, mid + 40);
  ctx.lineTo(cx + halfW, bottom);
}

function cornerOrnament(ctx: CanvasRenderingContext2D, x: number, y: number, sx: number, sy: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.lineWidth = 3;
  ctx.strokeStyle = goldGradient(ctx, 0, 0, size, size);
  for (let r = size * 0.35; r <= size; r += size * 0.21) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI / 2);
    ctx.stroke();
  }
  star(ctx, size * 0.42, size * 0.42, size * 0.2, 8);
  ctx.stroke();
  star(ctx, size * 0.78, size * 0.2, size * 0.1, 8);
  ctx.stroke();
  star(ctx, size * 0.2, size * 0.78, size * 0.1, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawCover(logo: HTMLImageElement | null): HTMLCanvasElement {
  const W = 768, H = 1024;
  const [c, ctx] = canvas(W, H);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0d6a40");
  g.addColorStop(1, "#06432b");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // chamde ka halka daana
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.06)";
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }
  // sunehri dohri chaukhat
  ctx.strokeStyle = goldGradient(ctx, 0, 0, W, H);
  ctx.lineWidth = 9;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, W - 112, H - 112);
  // kone
  const s = 150;
  cornerOrnament(ctx, 60, 60, 1, 1, s);
  cornerOrnament(ctx, W - 60, 60, -1, 1, s);
  cornerOrnament(ctx, 60, H - 60, 1, -1, s);
  cornerOrnament(ctx, W - 60, H - 60, -1, -1, s);
  // beech ka mehraab
  ctx.lineWidth = 7;
  ctx.strokeStyle = goldGradient(ctx, 0, 100, 0, 900);
  arch(ctx, W / 2, 150, 880, 250);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  arch(ctx, W / 2, 175, 860, 232);
  ctx.stroke();
  ctx.fillStyle = "rgba(0,0,0,.13)";
  arch(ctx, W / 2, 175, 860, 232);
  ctx.fill();
  if (logo) {
    const lw = 400;
    const lh = (lw * logo.naturalHeight) / logo.naturalWidth;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.55)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(logo, W / 2 - lw / 2, 520 - lh / 2, lw, lh);
    ctx.restore();
  }
  return c;
}

// Andar ka kagaz: halka malai rang, sunehri kinara, mehraab ka panel aur kone ki jaali.
// side: "right" = dayein page (gutter baayein), "left" = baayein page (gutter dayein)
export function drawPage(side: "right" | "left"): HTMLCanvasElement {
  const W = 768, H = 1024;
  const [c, ctx] = canvas(W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 700);
  g.addColorStop(0, "#fffaf0");
  g.addColorStop(1, "#f0e2bd");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = "rgba(120,90,30,.03)";
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }
  ctx.strokeStyle = goldGradient(ctx, 0, 0, W, H);
  ctx.lineWidth = 6;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(58, 58, W - 116, H - 116);
  cornerOrnament(ctx, 60, 60, 1, 1, 130);
  cornerOrnament(ctx, W - 60, 60, -1, 1, 130);
  cornerOrnament(ctx, 60, H - 60, 1, -1, 130);
  cornerOrnament(ctx, W - 60, H - 60, -1, -1, 130);
  ctx.lineWidth = 6;
  ctx.strokeStyle = goldGradient(ctx, 0, 100, 0, 900);
  arch(ctx, W / 2, 190, 850, 240);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.4)";
  arch(ctx, W / 2, 190, 850, 240);
  ctx.fill();
  // gutter ki parchhai
  const sh = side === "right" ? ctx.createLinearGradient(0, 0, 150, 0) : ctx.createLinearGradient(W, 0, W - 150, 0);
  sh.addColorStop(0, "rgba(90,60,10,.42)");
  sh.addColorStop(1, "rgba(90,60,10,0)");
  ctx.fillStyle = sh;
  ctx.fillRect(0, 0, W, H);
  return c;
}

// Pannon ka sunehri kinara (patli patli lakeeren)
export function drawEdge(): HTMLCanvasElement {
  const [c, ctx] = canvas(64, 128);
  for (let y = 0; y < 128; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? "#f0cf68" : "#b98c28";
    ctx.fillRect(0, y, 64, 2);
  }
  return c;
}

export function drawSpine(): HTMLCanvasElement {
  const [c, ctx] = canvas(64, 256);
  ctx.fillStyle = "#0a5a37";
  ctx.fillRect(0, 0, 64, 256);
  ctx.fillStyle = goldGradient(ctx, 0, 0, 64, 0);
  for (const y of [22, 30, 100, 108, 150, 158, 226, 234]) ctx.fillRect(0, y, 64, 3);
  return c;
}

export function drawContactShadow(): HTMLCanvasElement {
  const [c, ctx] = canvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,.65)");
  g.addColorStop(0.6, "rgba(0,0,0,.25)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return c;
}

export function drawSpark(): HTMLCanvasElement {
  const [c, ctx] = canvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,244,190,1)");
  g.addColorStop(0.35, "rgba(255,210,100,.6)");
  g.addColorStop(1, "rgba(255,200,80,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return c;
}
