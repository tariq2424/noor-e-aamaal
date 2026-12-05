// Report ke pages ka hisaab: kitne member ek page par aayein. Sirf function, test ho sakta hai.
// Pehle page par header aur ginti ki patti bhi hoti hai, isliye usmein kam member aate hain.
// Aakhri page par "Total" ki line bhi chahiye, isliye usse ek line ki jagah chhodi jaati hai.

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
  // Aakhri page bhara ho to Total ke liye ek naya page.
  const lastCap = pages.length === 1 ? FIRST_PAGE_ROWS : OTHER_PAGE_ROWS;
  if (pages[pages.length - 1].length >= lastCap) pages.push([]);
  return pages;
}
