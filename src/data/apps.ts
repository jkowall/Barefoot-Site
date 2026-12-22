/** The single source for every fact the site states about an app. Check each line against the app's
    own README and CHANGELOG before changing it, and describe only what has shipped. */
export interface AppInfo {
  slug: "planner" | "blender" | "choptima";
  name: string;
  summary: string;
  url: string;
  repo: string;
  platforms: string;
  features: string[];
  data: string;
  /** Wording fixed by the owner. scripts/check-dist.mjs fails the build if it changes. */
  notice?: string;
  store?: { label: string; url: string };
  /** Pages that exist today, checked against the app's repository. */
  links: { label: string; url: string }[];
}

export const apps: AppInfo[] = [
  {
    slug: "planner",
    name: "Barefoot Planner",
    summary: "Plans open-circuit and CCR dives, including gas use and reserves.",
    url: "https://planner.barefootdive.app/",
    repo: "https://github.com/jkowall/Barefoot-Planner",
    links: [
      { label: "Changelog", url: "https://github.com/jkowall/Barefoot-Planner/blob/main/CHANGELOG.md" },
      { label: "Report a problem", url: "https://github.com/jkowall/Barefoot-Planner/issues" },
    ],
    platforms: "Web. The iOS and Android apps aren't in app stores yet.",
    features: [
      "Open-circuit and CCR plans with gradient factors, travel and deco gases, and bailout",
      "Gas use and reserves, including thirds, sixths, and rock bottom",
      "Eleven calculators, including maximum operating depth, best mix, equivalent narcotic depth, and gas density",
      "Saved plans and cylinder records in Tank Bank",
      "Experimental cave route and scenario planning",
    ],
    data: "Plans and Tank Bank records stay in your browser. There are no accounts. Clearing your browser storage removes them.",
    notice:
      "Formerly Barefoot Dive at barefootdive.app. Saved plans and Tank Bank entries from the old address were not carried over.",
  },
  {
    slug: "blender",
    name: "Barefoot Blender",
    summary: "Nitrox and trimix blending for divers and fill stations.",
    url: "https://trimix-blender.com/",
    repo: "https://github.com/jkowall/Barefoot-Blender",
    links: [
      { label: "Changelog", url: "https://github.com/jkowall/Barefoot-Blender/blob/main/CHANGELOG.md" },
      { label: "Support", url: "https://trimix-blender.com/support/" },
      { label: "Privacy", url: "https://trimix-blender.com/privacy/" },
    ],
    platforms: "Free on the web. The iPhone and iPad app requires an annual subscription.",
    features: [
      "Partial pressure blending with bleed-down steps",
      "GERG-2008 for real-gas pressure calculations, or ideal gas calculations for training",
      "Top-off projections, and fills that use up to three gases from as many as six sources",
      "Fill cost, tank conversion, and blend history",
      "A training mode that shows the calculations worked by hand",
    ],
    data: "Settings and blend history stay on your device.",
    store: { label: "App Store", url: "https://apps.apple.com/us/app/barefoot-blender/id6773279505" },
  },
  {
    slug: "choptima",
    name: "Barefoot Choptima",
    summary: "A checklist for the Dive Rite O2ptima CM chest-mount rebreather.",
    url: "https://choptima.barefootdive.app/",
    repo: "https://github.com/jkowall/Barefoot-Choptima",
    links: [
      { label: "Changelog", url: "https://github.com/jkowall/Barefoot-Choptima/blob/main/CHANGELOG.md" },
      { label: "User guide", url: "https://jkowall.github.io/Barefoot-Choptima/" },
      { label: "Support", url: "https://choptima.barefootdive.app/support/" },
      { label: "Privacy", url: "https://choptima.barefootdive.app/privacy/" },
    ],
    platforms: "Web. The iOS and Android apps aren't in app stores yet.",
    features: [
      "Assembly, Survival, Preflight, and Post Dive lists for Gen 1 and Gen 2 units",
      "Typed readings and timers, with out-of-range readings flagged",
      "Oxygen cell tracking by serial number and expiry date",
      "Checklist history with a printable build sheet",
      "An interactive 3D illustration of the rebreather",
    ],
    data: "Records stay in your browser. You can export them to a file.",
    notice:
      "Barefoot Choptima is not affiliated with or endorsed by Dive Rite; the manufacturer's current checklist is authoritative.",
  },
];
