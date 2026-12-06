const HEX = 16;
const CHANNEL_MAX = 255;
const LINEAR_KNEE = 0.03928;
const LINEAR_SLOPE = 12.92;
const GAMMA_OFFSET = 0.055;
const GAMMA_SCALE = 1.055;
const GAMMA = 2.4;
const RED_WEIGHT = 0.2126;
const GREEN_WEIGHT = 0.7152;
const BLUE_WEIGHT = 0.0722;
const FLARE = 0.05;
const RED_AT = 1;
const GREEN_AT = 3;
const BLUE_AT = 5;

export const COLOUR_PATTERN = '^#[0-9a-fA-F]{6}$';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function rgbOf(hex: string): Rgb {
  const at = (i: number): number => parseInt(hex.slice(i, i + 2), HEX);
  return { r: at(RED_AT), g: at(GREEN_AT), b: at(BLUE_AT) };
}

function hexOf(c: Rgb): string {
  const two = (v: number): string => Math.round(v).toString(HEX).padStart(2, '0');
  return `#${two(c.r)}${two(c.g)}${two(c.b)}`;
}

function linear(channel: number): number {
  const c = channel / CHANNEL_MAX;
  return c <= LINEAR_KNEE ? c / LINEAR_SLOPE : ((c + GAMMA_OFFSET) / GAMMA_SCALE) ** GAMMA;
}

function luminance(hex: string): number {
  const c = rgbOf(hex);
  return RED_WEIGHT * linear(c.r) + GREEN_WEIGHT * linear(c.g) + BLUE_WEIGHT * linear(c.b);
}

/** Blends from toward to by amount (0 keeps from, 1 gives to); both #rrggbb. */
export function mix(from: string, to: string, amount: number): string {
  const a = rgbOf(from);
  const b = rgbOf(to);
  const lerp = (x: number, y: number): number => x + (y - x) * amount;
  return hexOf({ r: lerp(a.r, b.r), g: lerp(a.g, b.g), b: lerp(a.b, b.b) });
}

/** WCAG 2 contrast ratio of two #rrggbb colours, 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + FLARE) / (Math.min(la, lb) + FLARE);
}
