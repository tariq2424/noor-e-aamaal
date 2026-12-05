// Intro (shuruaati screen) dikhana hai ya nahi, ye yahan yaad rehta hai.
// Pehle se chalu hota hai. User Settings se band kar sakta hai.

const KEY = "noor-intro";

export function isIntroOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setIntroOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Save na ho to koi baat nahi, agli baar phir intro dikhega.
  }
}
