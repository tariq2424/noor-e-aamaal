// report ke ek page par kitne member aayein (pehle page par header ki wajah se kam)

export const FIRST_PAGE_ROWS = 8;
export const OTHER_PAGE_ROWS = 11;

export function paginate<T>(items: T[]): T[][] {
  if (items.length === 0) return [[]];
  const pages: T[][] = [];
  let i = 0;
  while (i < items.length) {
    const cap = pages.length === 0 ? FIRST_PAGE_ROWS : OTHER_PAGE_ROWS;
    pages.push(items.slice(i, i + cap));
    i += cap;
  }
  // last page full ho to total ke liye naya page
  const lastCap = pages.length === 1 ? FIRST_PAGE_ROWS : OTHER_PAGE_ROWS;
  if (pages[pages.length - 1].length >= lastCap) pages.push([]);
  return pages;
}
