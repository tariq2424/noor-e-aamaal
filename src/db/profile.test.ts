import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "./db";
import { addMember } from "./members";
import { adoptProfile, createProfile, getProfile, removeProfile, updateProfile } from "./profile";

beforeEach(async () => {
  await db.members.clear();
});

describe("profile", () => {
  it("naya profile member bhi ban jaata hai", async () => {
    await createProfile("  Rehana  ", " Pune ");
    const me = await getProfile();
    expect(me?.name).toBe("Rehana");
    expect(me?.city).toBe("Pune");
    expect(me?.active).toBe(true);
    expect(await db.members.count()).toBe(1);
  });

  it("pehle se list wale member ko profile banane par dobara add nahi hota", async () => {
    await addMember("Ayesha", "");
    await addMember("Rehana", "");
    const rehana = (await db.members.toArray()).find((m) => m.name === "Rehana")!;
    await adoptProfile(rehana.id, "Rehana Khan", "Pune");
    expect(await db.members.count()).toBe(2);
    const me = await getProfile();
    expect(me?.id).toBe(rehana.id);
    expect(me?.name).toBe("Rehana Khan");
  });

  it("sirf ek hi profile rehta hai", async () => {
    await createProfile("A", "");
    await addMember("B", "");
    const b = (await db.members.toArray()).find((m) => m.name === "B")!;
    await adoptProfile(b.id, "B", "");
    expect((await db.members.toArray()).filter((m) => m.isSelf).length).toBe(1);
    expect((await getProfile())?.name).toBe("B");
  });

  it("naam aur shehar badalna", async () => {
    await createProfile("Rehana", "Pune");
    await updateProfile("Rehana Khan", "Mumbai");
    const me = await getProfile();
    expect([me?.name, me?.city]).toEqual(["Rehana Khan", "Mumbai"]);
  });

  it("profile hatane par member aur uska record bana rehta hai", async () => {
    await createProfile("Rehana", "Pune");
    await removeProfile();
    expect(await getProfile()).toBeUndefined();
    expect(await db.members.count()).toBe(1);
    expect((await db.members.toArray())[0].name).toBe("Rehana");
  });
});
