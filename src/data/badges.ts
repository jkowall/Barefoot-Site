import type { ImageMetadata } from "astro";
import type { AppInfo } from "./apps";
import planner from "../assets/badges/planner.png";
import blender from "../assets/badges/blender.png";
import choptima from "../assets/badges/choptima.png";

/** Each app's own badge. The Barefoot Dive badge, family.png, stands for all three. */
export const badges: Record<AppInfo["slug"], ImageMetadata> = { planner, blender, choptima };
