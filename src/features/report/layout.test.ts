import { describe, expect, it } from "vitest";
import { paginate } from "./layout";

const n = (k: number) => Array.from({ length: k }, (_, i) => i);

describe("paginate", () => {
  it("khaali list mein ek page", () => expect(paginate([]).length).toBe(1));
  it("kam member ek page par", () => expect(paginate(n(5)).map((p) => p.length)).toEqual([5]));
  it("pehla page bhara ho to Total ke liye naya page", () => expect(paginate(n(8)).map((p) => p.length)).toEqual([8, 0]));
  it("15 member do page mein", () => expect(paginate(n(15)).map((p) => p.length)).toEqual([8, 7]));
  it("kabhi koi member chhoot nahi jaata", () => {
    for (let k = 0; k < 60; k++) expect(paginate(n(k)).flat().length).toBe(k);
  });
});
