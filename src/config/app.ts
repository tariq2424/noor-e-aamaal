// app ka naam, version aur link, sab ek jagah

export const APP_NAME_HI = "नूर-ए-आमाल";
export const APP_NAME_EN = "Noor-e-Aamaal";
export const APP_VERSION = "0.1.0";

export const DEVELOPER_NAME = "Khalak Tariq Abdul Aziz";

// tracking is mahine se shuru
export const START_MONTH = "2027-01";

// live app ka link (report ke QR me). Test ke liye VITE_APP_LINK
export const APP_LINK: string = (import.meta.env.VITE_APP_LINK as string | undefined) ?? "https://tariq2424.github.io/noor-e-aamaal/";

export function reportLink(): string {
  return APP_LINK;
}
