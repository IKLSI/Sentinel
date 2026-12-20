import {
  DONUT_SIZE,
  DONUT_THICKNESS,
} from "@/components/features/Dashboard/constants";
import type { DependencyStatusKey } from "@/components/features/Dashboard/ParkHero/_components/DependencyDonut/types";

export const FULL_TURN_DEGREES = 360;

export const RADIUS = (DONUT_SIZE - DONUT_THICKNESS) / 2;

export const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const CENTER = DONUT_SIZE / 2;

export const STATUS_ORDER: DependencyStatusKey[] = [
  "upToDate",
  "minorUpdate",
  "majorUpdate",
  "endOfLife",
  "vulnerable",
];
