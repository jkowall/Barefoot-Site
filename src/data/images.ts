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
      { src: plannerPhone1, alt: "Planner on a phone, showing a calculated plan with runtime, decompression time, and maximum depth." },
      { src: plannerPhone2, alt: "Planner on a phone, showing the depth profile and the time spent in each phase." },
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
      { src: blenderPhone1, alt: "Blender on a phone, showing the start tank and target blend fields." },
      { src: blenderPhone2, alt: "Blender on a phone, showing the blend plan with three fill steps." },
    ],
  },
  choptima: {
    card: choptimaDetail,
    detail: {
      src: choptimaDetail,
      alt: "Choptima's 3D model of a chest-mount rebreather, seen from the front.",
      caption: "The 3D rig explorer. It is an illustration and can't verify fit or installation.",
    },
    phones: [
      { src: choptimaPhone1, alt: "Choptima on a phone, showing the first step of the Assembly list." },
      { src: choptimaPhone2, alt: "Choptima on a phone, showing the 3D rig explorer." },
    ],
  },
};
