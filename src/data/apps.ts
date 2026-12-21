/** The single source for every fact the site states about an app. Check each line against the app's
    own README and CHANGELOG before changing it, and describe only what has shipped. */
export interface AppInfo {
  slug: "planner" | "blender" | "choptima";
  name: string;
  job: string;
  summary: string;
  url: string;
  repo: string;
  mark?: string;
  platforms: string;
  features: string[];
  data: string;
  /** Wording fixed by the owner. scripts/check-dist.mjs fails the build if it changes. */
  notice?: string;
  store?: { label: string; url: string };
}

export const apps: AppInfo[] = [
  {
    slug: "planner",
    name: "Barefoot Planner",
    job: "Plan the dive",
    summary: "Technical dive planning for open circuit and CCR, with gas and reserve accounting.",
    url: "https://planner.barefootdive.app/",
    repo: "https://github.com/jkowall/Barefoot-Dive",
    platforms: "Web. The iOS and Android apps are not in a store yet.",
    features: [
      "Open circuit and CCR plans with gradient factors, travel and deco gases, and bailout",
      "Gas use and reserves, including thirds, sixths, and rock bottom",
      "Eleven calculators, including MOD, best mix, END, and gas density",
      "Tank Bank records for your cylinders, and saved plans",
      "An experimental cave route and scenario workflow",
    ],
    data: "Plans and Tank Bank records stay in your browser. There are no accounts. Clearing your browser storage removes them.",
    notice:
      "Formerly Barefoot Dive at barefootdive.app. Saved plans and Tank Bank entries from the old address were not carried over.",
  },
  {
    slug: "blender",
    name: "Barefoot Blender",
    job: "Blend the gas",
    summary: "Nitrox and trimix blending for divers and fill stations.",
    url: "https://trimix-blender.com/",
    repo: "https://github.com/jkowall/Barefoot-Blender",
    platforms: "Web, and iPhone and iPad on the App Store. The iOS app needs a yearly subscription; the web app does not.",
    features: [
      "Partial pressure blending with bleed-down steps",
      "GERG-2008 real-gas pressures, or ideal gas math for training",
      "Top-off projections and multi-gas fills from up to six sources",
      "Fill cost, tank conversion, and blend history",
      "A training mode that shows the hand math",
    ],
    data: "Settings and blend history stay on your device.",
    store: { label: "App Store", url: "https://apps.apple.com/us/app/barefoot-blender/id6773279505" },
  },
  {
    slug: "choptima",
    name: "Barefoot Choptima",
    job: "Build and check the unit",
    summary: "A digital checklist for the Dive Rite O2ptima CM chest-mount rebreather.",
    url: "https://choptima.barefootdive.app/",
    repo: "https://github.com/jkowall/Barefoot-Choptima",
    mark: "Preview",
    platforms: "Web. The iOS and Android apps are not in a store yet.",
    features: [
      "Assembly, Survival, Preflight, and Post Dive lists for Gen 1 and Gen 2 units",
      "Typed readings, timers, and range flags",
      "Oxygen cells tracked by serial number, with expiry",
      "A history of runs with a printable build sheet",
      "An illustrative 3D rig explorer",
    ],
    data: "Records stay in your browser and nothing is sent anywhere. You can export them to a file.",
    notice:
      "Barefoot Choptima is not affiliated with or endorsed by Dive Rite; the manufacturer's current checklist is authoritative.",
  },
];
