# नूर-ए-आमाल (Noor-e-Aamaal)

Islami mahana amal tracker. Ek zimmedar apni 10-15 islami behnon ka mahine ka record rakhti hai aur report banati hai.
Poora data sirf phone ke andar rehta hai (koi server nahi).

Developer: Khalak Tariq Abdul Aziz

## Chalane ka tareeka

```
npm install
npm run dev      # development
npm run test     # calendar ke tests
npm run build    # asli build (dist/ folder)
```

Node.js 20 ya naya chahiye.

Mummy ka phone: Galaxy J2 (2018), Android 7.1.1, Chrome 119, Samsung Internet 20. Styling ke liye Tailwind 3 liya hai taaki purane browser par bhi rang sahi dikhein.

## Phase 2 mein kya bana

- Splash screen: pehli baar ~3 second (Madina, Makkah, naam, subtitle, Skip), baad ki baar ~1 second (icon aur naam). `src/components/Splash.tsx`
- Madina aur Makkah ki images optimize hokar `src/assets/images/` mein (offline bhi chalti hain)
- Har page ke title ke saath chhota gumbad ka nishaan, aur bahut halka jaali design peeche

- App icon (Kaaba, Gumbad-e-Khazra, hilal): `public/icon.svg`, aur PNG sizes `public/icons/`
- Header ki tasveer (`src/components/HeroArt.tsx`), sab apna banaya vector design
- Reusable components: `Button`, `Card`, `StatusChip`, `Notice`, `ConfirmDialog`
- Phone, tablet aur desktop ke liye alag layout (desktop par home do column mein)
- Screen badalne par page upar se shuru

## Phase 1 mein kya bana

- Hindi aur English (Hindi mein bol-chaal ke Islami shabd)
- Home: is mahine ke hafte (Shanivar se shuru), tareekhein, faal members ki ginti
- Members: jodna, naam badalna, faal/ghair-faal, hatana (confirm ke baad), naam se talash
- Calendar ka hisaab aur uske 12 tests
- Tracking January 2027 se shuru (`START_MONTH`, `src/config/app.ts`)
- Settings mein ऐप ke baare mein jaankari

## Kaun si file mein kya hai

| File | Kaam |
| --- | --- |
| `src/main.tsx` | App shuru karti hai |
| `src/App.tsx` | Kaun sa link kaun si screen kholta hai |
| `src/config/app.ts` | App ka naam, developer ka naam |
| `src/domain/calendar.ts` | Mahine ke din, leap year, hafte ke slot |
| `src/domain/calendar.test.ts` | Calendar ke tests |
| `src/domain/types.ts` | Member aur WeekSlot ke type |
| `src/db/db.ts` | Phone ka database (Dexie) |
| `src/db/members.ts` | Member jodna, badalna, hatana |
| `src/i18n/hi.ts`, `en.ts` | Screen par dikhne wale saare shabd |
| `src/i18n/index.tsx` | Zabaan badalna aur yaad rakhna |
| `src/components/Layout.tsx` | Header aur neeche ke 3 button |
| `src/components/ConfirmDialog.tsx` | "Pakka hatana hai?" ka dabba |
| `src/components/Button.tsx` | Poore app ka ek button (hara, safed, laal) |
| `src/components/Card.tsx` | Safed dabba jisme section ka content rehta hai |
| `src/components/StatusChip.tsx` | "एक्टिव" / "इनएक्टिव" ka chhota label |
| `src/components/Notice.tsx` | "सेव हो गया" jaisa hara sandesh |
| `src/components/HeroArt.tsx` | Header ki tasveer |
| `src/components/Splash.tsx` | Intro: Madina/Makkah, 3D logo, naam, (~6.5 sec, Settings se band hota hai) |
| `src/components/Model3D.tsx` | 3D model wala intro logo |
| `src/domain/tracker.ts` (+ `tracker.test.ts`) | Tracker ka hisaab: ho gaya/baaki, ginti, kul. Bina database ke, isliye test hota hai |
| `src/db/records.ts` | Tap karne par record save karna (transaction mein) |
| `src/features/tracker/TrackerPage.tsx` | Tracker screen: mahine ka naam, do tarah ka view |
| `src/features/tracker/ByActivity.tsx` | Aamaal ke hisaab se: amal + hafta chuno, members par tap |
| `src/features/tracker/ByMember.tsx` | Member ke hisaab se: poori table, har member ki ek line, kul ginti |
| `src/features/tracker/CheckBox.tsx` | Tick wala bada dabba |
| `src/domain/history.ts` (+ `history.test.ts`) | Mahine ki list, kis mahine mein kaun dikhega, mahine ka saar. Rollover ka hisaab |
| `src/features/history/HistoryPage.tsx` | History: saare mahine, har ek ka saar, dabane par us mahine ka tracker |
| `src/components/ExitGuard.tsx` | Home par back dabane par "ऐप बंद करें?" popup |
| `src/config/intro.ts` | Intro on/off yaad rakhta hai |
| `src/components/DomeEmblem.tsx`, `PageTitle.tsx` | Gumbad ka chhota nishaan aur page title |
| `src/components/pattern.ts` | Jaali design |
| `src/assets/images/` | Madina aur Makkah ki optimize images |
| `public/icon.svg`, `public/icons/` | App icon aur uske PNG |
| `src/features/home/HomePage.tsx` | Home screen |
| `src/features/members/MembersPage.tsx` | Members ki list |
| `src/features/members/MemberForm.tsx` | Member jodne/badalne ka form |
| `src/features/settings/SettingsPage.tsx` | Zabaan aur About |

## Calendar ke rules

- Mahina 1 tareekh se aakhri tareekh tak, agle mahine ki 1 tareekh ko naya mahina.
- Har Shanivar se naya hafta; mahine ke aakhir ka hafta aakhri tareekh par kat jaata hai.
- 4 Shanivar to 4 hafte, 5 Shanivar to 5 hafte.
- Khamosh Shahzada: mahine ki 1 tareekh.

## Aage ke phase

Tracker (Phase 3), mahina badalna aur History (4), image/PDF report (5), PWA aur backup (7).

## Phase 3: Tracker

- Naya tab "Tracker". Mahina apne aap `START_MONTH` ya aaj ke mahine se chalta hai.
- Do view: **aamaal ke hisaab se** (amal chuno, hafta chuno, members par tap) aur **member ke hisaab se** (table, har member ki saari ginti ek line mein, neeche kul).
- Record database ke `records` table mein jaata hai (Dexie version 2). Purana members ka data nahi chhedta.
- Member hatane par uske saare records bhi hat jaate hain.
- Hafte mahine ke Shanivar ke hisaab se 4 ya 5 hote hain (calendar.ts). Mahine se bahar ke hafte ginti mein nahi aate.

### Phase 3.1 (sudhaar)
- Poore naam: Madani Muzakara, Haftawar Risala. Matrix mein poora grid aur har amal ke naam ke neeche line, uske neeche hafta 1 se 5.
- Tracker mein pehle "By activity" (mummy ke liye), baad mein "By member".
- Intro: logo chhote se bada hokar aata hai. Page badalne par halka fade/slide.
- Home mein mahine ki ginti ki patti, active/inactive ginti, is hafte ka nishaan, seedhe button.
- Back button ka "Close the app?" popup ab sirf tab aata hai jab app ki pehli screen se bahar jaane wale ho.

## Phase 4: Mahine aur History

- **Rollover:** mahina aaj ki tareekh se tay hota hai (shuruaat `START_MONTH`). 1 tareekh ko naya mahina khaali shuru hota hai.
  Har mahine ka record apni key (`2027-02`) mein hai, isliye purana kuch hat'ta nahi.
- **Tracker mein mahina badalna:** upar ke teer se. Shuruaat ke mahine se pehle ya aaj ke baad ke mahine par nahi ja sakte.
  Purane mahine mein bhi tick badal sakte hain (neeche note aata hai).
- **Kaun dikhega:** naya member purane mahino mein nahi dikhta. Aaj ke mahine mein sirf active, purane mahine mein
  inactive bhi agar us mahine uska record ho.
- **History tab:** har mahine ka percent, har amal ki ginti, dabane par us mahine ka tracker.
- **Home:** neeche ke do button hata kar "Activity status" card (chaaron amal ka haal, weekly ka aaj ke hafte ka).
- **Tracker:** pehle "By member", phir "By activity". Jo view chuna wo yaad rehta hai.
- **Switch:** gol safed knob ab flex se bilkul beech mein.

## Phase 4.1 - Mobile fit (har screen size par bina cut ke)

| File | Kya karta hai |
|---|---|
| `src/features/tracker/MemberCards.tsx` | Phone/tablet par har member ka card (horizontal scroll nahi) |
| `src/hooks/useMediaQuery.ts` | 1024px se bade screen par table, baaki par cards |
| `src/features/members/MembersPage.tsx` | Add button poori width, lambe naam/notes wrap |
| `src/components/Layout.tsx` | Header text model par nahi chadhta, nav labels 200% font tak theek |
| `src/components/Splash.tsx`, `src/index.css` | Skip button: portrait mein neeche, landscape mein upar-daayen |

Naya package nahi joda: `npm install` ki zarurat nahi. Bas `npm run dev` restart karo.
| `src/components/Layout.tsx`, `HeroArt.tsx` | Header: text aur logo ek flex row mein, vertically center, barabar spacing |

## Phase 5 - Report (PNG aur PDF)

| File | Kya karta hai |
|---|---|
| `src/features/report/ReportPage.tsx` | Report ka screen: preview, Save image / Save PDF / Share |
| `src/features/report/ReportSheet.tsx` | A4 lete hue kagaz ka design (app ki theme, logo, QR, developer naam) |
| `src/features/report/capture.ts` | HTML ko PNG/PDF mein badalna (html-to-image, jsPDF), share |
| `src/features/report/layout.ts` | Kitne member ek page par (test ke saath) |
| `src/features/tracker/ByMember.tsx` | Table ka upar-left corner aur double border theek kiya |

Naye package: `jspdf`, `html-to-image`, `qrcode` => **`npm install` chalana zaroori hai.**
QR ka link: `src/config/app.ts` mein `APP_LINK` (hosting ke baad asli link daalna). Khaali ho to QR nahi aata.

### Phase 5.1 - Report sudhaar
- Preview ab poori chaudai mein (callback ref), page bhara dikhe isliye line ki unchai jagah ke hisaab se (48 se 110 px).
- Jo amal nahi hua uski jagah laal cross, legend neeche (Done / Not done).
- QR ka link: `reportLink()` in `src/config/app.ts`: `APP_LINK` ho to wahi, warna jis address par app khuli hai (hosting ke baad apne aap asli link).

## Phase 6 - App icon aur naya logo

| File | Kya karta hai |
|---|---|
| `public/icons/`, `public/icon.svg` | App icon: 512, 192, maskable, apple-touch, favicon |
| `src/assets/images/haramain-3d.webp` | Naya 3D logo (intro, header, Settings, report) |
| `src/components/Splash.tsx` | Intro: logo wala (bina kitaab ke), Skip ke saath |
| `index.html`, `src/App.tsx` | Hara "boot" parda: intro se pehle dashboard kabhi nahi dikhta |

Hindi mein "Monthly" ki jagah "माहाना". Koi naya package nahi.

### Phase 6 - Language aur animation polish
| Kya | Kahan |
|---|---|
| Tick lagte hi "pop", dialog/sandesh ka khulna, cards ka halka aana (stagger), focus ring, tap ki der hatana | `src/index.css` (aakhri hissa "Phase 6") |
| "Pakka?" dabba body mein (portal): card ki animation use apne andar nahi jakadti | `src/components/ConfirmDialog.tsx` |
| Hindi wording: "खाने" -> "बॉक्स", "बाक़ी" ek jaisa; page ki `lang` aur tab ka naam zabaan ke saath badalta hai | `src/i18n/hi.ts`, `src/i18n/index.tsx` |
| "Animation kam karo" chuna ho to saari polish band | `src/index.css` (prefers-reduced-motion) |

## Phase 7 — Install, Backup aur GitHub Pages

| File | Kaam |
| --- | --- |
| `public/manifest.webmanifest` | App ka naam, rang, icon — "Add to Home screen" ke liye |
| `vite.config.ts` | `base: "./"` (kisi bhi sub-folder par chale) + build ke waqt `sw.js` (offline) apne aap banta hai |
| `src/main.tsx` | Production mein `sw.js` register karta hai |
| `src/domain/backup.ts` (+ test) | Backup file banana aur jaanchna (galat/kharab file pakadna) |
| `src/db/backup.ts` | Backup lena, file se data wapas lagana (ek transaction mein) |
| `src/features/settings/SettingsPage.tsx` | Backup card + About |
| `.github/workflows/deploy.yml` | `main` par push karte hi GitHub Pages par live |

### GitHub par daalne ke steps (ek baar)

1. https://github.com/new par jao. Owner `tariq2424`, repo name `noor-e-aamaal`, **Public**. README/gitignore mat jodna. Create.
2. Project folder mein terminal kholo (`node_modules` aur `dist` `.gitignore` mein pehle se hain):
   ```
   git init
   git add .
   git commit -m "Noor-e-Aamaal"
   git branch -M main
   git remote add origin https://github.com/tariq2424/noor-e-aamaal.git
   git push -u origin main
   ```
3. Repo mein **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. **Actions** tab mein "Deploy to GitHub Pages" hara hone tak ruko (1–2 minute).
5. App yahan khulega: https://tariq2424.github.io/noor-e-aamaal/ — report ka QR bhi isi par kholta hai.
6. Mummy ke phone par Chrome mein ye link kholo → browser menu (⋮) → **Add to Home screen / Install app**. Pehli baar internet chahiye, uske baad offline chalta hai.

Update karna ho: badlav karke `git add . && git commit -m "update" && git push`. App apne aap naya ho jata hai (phone par ek-do baar kholne par).

### Backup
Settings → **Save backup** ek `.json` file banata hai (Share dikhe to seedha WhatsApp par bhej sakte ho). Phone badle/data jaye to Settings → **Restore from file**. Restore purana data badal deta hai, isliye pehle poochta hai.
