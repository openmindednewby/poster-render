import type { TextShadow } from '../types';

const HEX_BASE = 16;
const RED = 1;
const GREEN = 3;
const BLUE = 5;
const CHANNEL = 2;

export interface ShadowOp {
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

function channel(hex: string, at: number): number {
  return parseInt(hex.slice(at, at + CHANNEL), HEX_BASE);
}

/** The rgba() string for a #rrggbb colour at the given opacity. */
export function rgbaOf(hex: string, opacity: number): string {
  return `rgba(${channel(hex, RED)}, ${channel(hex, GREEN)}, ${channel(hex, BLUE)}, ${opacity})`;
}

/** Scales an em shadow to the line's pixel font size. */
export function shadowOp(shadow: TextShadow, size: number): ShadowOp {
  return { color: rgbaOf(shadow.color, shadow.opacity), blur: shadow.blur * size, offsetX: shadow.offsetX * size, offsetY: shadow.offsetY * size };
}
