export type WindowMood = "sunny" | "rainy" | "night";

export type LampLevel = 0 | 1 | 2;

export type InteractiveTarget =
  | "window"
  | "lamp"
  | "kettle"
  | "vinyl"
  | "notebook"
  | "cat";

export interface TooltipState {
  target: InteractiveTarget;
  label: string;
  x: number;
  y: number;
}
