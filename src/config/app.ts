// App ki pehchaan ek hi jagah rakhi hai, taaki naam ya developer ka naam badalna ho to sirf yahin badlein.

export const APP_NAME_HI = "नूर-ए-आमाल";
export const APP_NAME_EN = "Noor-e-Aamaal";
export const APP_VERSION = "0.1.0";

export const DEVELOPER_NAME = "Khalak Tariq Abdul Aziz";

// Tracking is mahine se shuru hoti hai. Isse pehle ke mahine app mein nahi aate.
export const START_MONTH = "2027-01";

// App ka asli link (GitHub Pages). Report ke QR aur footer mein yahi aata hai: scan karte hi app khulti hai.
// Test ke liye VITE_APP_LINK se badla ja sakta hai.
export const APP_LINK: string = (import.meta.env.VITE_APP_LINK as string | undefined) ?? "https://tariq2424.github.io/noor-e-aamaal/";

export function reportLink(): string {
  return APP_LINK;
}
