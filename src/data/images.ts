import type { ImageMetadata } from "astro";
import type { AppInfo } from "./apps";
import plannerDetail from "../assets/planner-detail.png";
import plannerPhone1 from "../assets/planner-phone-1.png";
import plannerPhone2 from "../assets/planner-phone-2.png";
import blenderPhone1 from "../assets/blender-phone-1.png";
import blenderPhone2 from "../assets/blender-phone-2.png";
import choptimaDetail from "../assets/choptima-detail.png";
import choptimaPhone1 from "../assets/choptima-phone-1.png";
import choptimaPhone2 from "../assets/choptima-phone-2.png";
import plannerCard from "../assets/planner-card.png";
import blenderCard from "../assets/blender-card.png";

interface Shot { src: ImageMetadata; alt: string }

/** Real captures with example data: Planner from the rename branch, Blender 1.2.1, Choptima 0.1.0. */
export const images: Record<AppInfo["slug"], { card: ImageMetadata; detail: Shot & { caption: string }; phones: [Shot, Shot] }> = {
  planner: {
    card: plannerCard,
    detail: {
      src: plannerDetail,
      alt: "Planner's depth profile chart: a descent to about 130 feet, a flat bottom, then an ascent in steps with two gas switches.",
      caption: "Depth profile for an example open-circuit plan on trimix 18/45: 131 ft for 25 minutes.",
    },
    phones: [
      { src: plannerPhone1, alt: "Planner on a phone, showing a calculated plan: runtime 57 minutes 20 seconds, 21 minutes of decompression stops, and a maximum depth of 131 ft." },
      { src: plannerPhone2, alt: "Planner on a phone, showing the depth profile with times for descent, bottom, ascent, and decompression stops." },
    ],
  },
  blender: {
    card: blenderCard,
    detail: {
      src: blenderCard,
      alt: "Blender's fill steps: add helium, add oxygen, then top off with air, each with its stop pressure and temperature.",
      caption: "Fill steps for an example trimix 18/45 blend, starting from an empty tank.",
    },
    phones: [
      { src: blenderPhone1, alt: "Blender on a phone, showing Standard Blend with an empty start tank and a target of trimix 18/45 at 3,000 psi." },
      { src: blenderPhone2, alt: "Blender on a phone, showing the GERG-2008 stop pressures and temperature fields for helium, oxygen, and air." },
    ],
  },
  choptima: {
    card: choptimaDetail,
    detail: {
      src: choptimaDetail,
      alt: "Choptima's 3D model of a chest-mount rebreather, seen from the front.",
      caption: "The 3D model illustrates the rig. It can't verify fit or installation.",
    },
    phones: [
      { src: choptimaPhone1, alt: "Choptima on a phone, showing the Gen 2 Assembly list at step 1 of 30, cleaning the breathing loop." },
      { src: choptimaPhone2, alt: "Choptima on a phone, showing the front of the Gen 2 rebreather with controls to rotate, zoom, and separate the parts." },
    ],
  },
};
