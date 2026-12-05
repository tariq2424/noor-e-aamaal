// Intro ka poora time-table (second mein). Kitaab (3D) aur logo/naam (HTML) dono isi se chalte hain,
// isliye sab ek saath, ek ghadi par rehta hai. Badalna ho to sirf yahin badlo.

export const T = {
  appear: 0.9, // band kitaab saamne aati hai
  openStart: 1.9, // kuch der band rehne ke baad cover khulna shuru
  openEnd: 3.6,
  leafStart: [2.25, 2.55, 2.85], // pannon ka palatna (har ek ~1 second)
  leafLen: 1.0,
  lightIn: 3.5, // sunehri roshni gutter se
  lightFull: 4.4,
  lightOut: 5.4, // roshni dheere hat-ti hai
  lightGone: 6.3, // iske baad koi roshni nahi
  logoRise: [4.1, 5.3], // logo beech se seedha upar
  logoSettle: [5.3, 6.2], // wapas kitaab ke beech mein tehar jaata hai
  nameIn: 6.1,
  subIn: 6.6,
  total: 7600, // ms
} as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOut = (x: number) => {
  const v = clamp01(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

// Roshni ki taakat: 0 se 1 tak chadhti hai, phir wapas 0 (aakhir mein bilkul nahi).
export function lightEnv(t: number): number {
  if (t <= T.lightIn || t >= T.lightGone) return 0;
  if (t < T.lightFull) return easeOut(seg(t, T.lightIn, T.lightFull));
  if (t < T.lightOut) return 1;
  return 1 - easeInOut(seg(t, T.lightOut, T.lightGone));
}
