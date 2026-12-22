import type { AppInfo } from "./apps";

export interface Video {
  id: string;
  title: string;
  /** What the video covers, from its own description, unless the title says it all. */
  about?: string;
  length: string;
  year: number;
}

/** John Bentley's videos, matched to the app whose subject they share. Titles, lengths, and years are
    as listed on his channel, https://www.youtube.com/@barefootbentley, on 2026-12-21. */
export const videos: Record<AppInfo["slug"], Video[]> = {
  planner: [
    { id: "L8gpLH2sYsU", title: "Open Circuit Deco Dive Planning", about: "Examples of open-circuit dive planning.", length: "4:54", year: 2026 },
    { id: "PEX1o5xpU8A", title: "Gas Calculations", about: "How to work out your surface gas consumption rate.", length: "6:18", year: 2026 },
    { id: "vMji0NBN888", title: "Dissimilar Gas Volume Planning", about: "An introduction to planning with cylinders that hold different volumes of gas.", length: "5:43", year: 2021 },
    { id: "NuBLJq2FBjg", title: "Dalton's Triangle", about: "A formula to use when you fill cylinders and plan dives.", length: "6:39", year: 2024 },
    { id: "fXvwlzvhPuM", title: "Gas Switch", about: "An example of a gas switch.", length: "0:29", year: 2024 },
    { id: "Md0IlhHF9lA", title: "Narcosis", length: "8:23", year: 2026 },
  ],
  blender: [
    { id: "D5ATrgclwYI", title: "Gas Blending App", about: "John shows a test version of Barefoot Blender.", length: "4:37", year: 2026 },
    { id: "30GRHAnmCeM", title: "Transfill Whips", about: "Transfill whips and boosters.", length: "5:48", year: 2026 },
    { id: "pdVFSLBM2RM", title: "Trimix, CCR, and Money", about: "Whether you spend less on trimix when you dive a rebreather.", length: "7:16", year: 2026 },
    { id: "6AqM7e-CKgs", title: "My Analysis Kit", about: "What John keeps in his gas analysis kit.", length: "4:21", year: 2024 },
    { id: "-CitIH-jEjc", title: "Labeling Cylinders", about: "Why and how to label your cylinders.", length: "6:19", year: 2024 },
  ],
  choptima: [
    { id: "iJ83Ep2d4Xs", title: "Calibrating the Choptima CCR", about: "A calibration refresher for certified Choptima divers.", length: "4:08", year: 2025 },
    { id: "B0qWzalTXqs", title: "Choptima Care", about: "A care and maintenance refresher for certified Choptima divers.", length: "6:33", year: 2026 },
    { id: "SbpYc7j19ls", title: "Choptima Scrubber Options", about: "Why John prefers ExtendAir cartridges to granular absorbent.", length: "3:53", year: 2023 },
    { id: "alzNu-16pBg", title: "Choptima Granular Scrubber", about: "The basics of using granular absorbent in the scrubber.", length: "5:49", year: 2026 },
    { id: "8NrJnPq4Pig", title: "Basic Cell Diagnosis", about: "The basics of diagnosing a failed oxygen cell.", length: "6:05", year: 2024 },
    { id: "msXdNgN9jaw", title: "Cell drop on CCR", about: "What happens when one oxygen cell disagrees with the others.", length: "2:07", year: 2026 },
    { id: "FaTrYxRTkLM", title: "Choptima Save a Dive Kit", about: "The spares John carries for his rebreather.", length: "3:36", year: 2024 },
    { id: "IPXAhqfKdZM", title: "Choptima Annual Service", about: "What annual service involves.", length: "3:26", year: 2025 },
  ],
};
