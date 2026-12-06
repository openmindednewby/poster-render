import { COLOUR_PATTERN, contrastRatio, mix } from './colour';
import { PaletteTone } from './enums/PaletteTone';
import { PALETTES } from './palettes';
import { FlierDocError } from './schema/validateFlierDoc';
import type { CustomPalette, FlierDoc, Palette } from './types';

const AA_TEXT = 4.5;
const AA_GRAPHIC = 3;
const STEPS = 20;
const WHITE = '#ffffff';
const BLACK = '#000000';

interface Grounds {
  background: string;
  tint: string;
  card: string;
  arch: string;
}

const GROUND_MIX = { background: 0.92, tint: 0.86, card: 0.97, arch: 0.84 };
const DARK_GROUND_MIX = { background: 0.86, tint: 0.8, card: 0.74, arch: 0.78 };
const INK_MIX = 0.75;
const SOFT_MIX = 0.45;

function groundsOf(primary: string, tone: PaletteTone): Grounds {
  const [base, amounts] = tone === PaletteTone.Dark ? [BLACK, DARK_GROUND_MIX] : [WHITE, GROUND_MIX];
  return {
    background: mix(primary, base, amounts.background),
    tint: mix(primary, base, amounts.tint),
    card: mix(primary, base, amounts.card),
    arch: mix(primary, base, amounts.arch),
  };
}

function readable(colour: string, grounds: Grounds, input: { away: string; min: number }): string {
  const worst = (c: string): number => Math.min(contrastRatio(c, grounds.background), contrastRatio(c, grounds.tint), contrastRatio(c, grounds.card));
  const steps = Array.from({ length: STEPS + 1 }, (_, i) => mix(colour, input.away, i / STEPS));
  return steps.find((c) => worst(c) >= input.min) ?? input.away;
}

const COLOUR = new RegExp(COLOUR_PATTERN);

function assertColours(spec: CustomPalette): void {
  const errors = (['primary', 'accent'] as const).filter((field) => !COLOUR.test(spec[field])).map((field) => `customPalette.${field} must be a #rrggbb colour`);
  if (errors.length > 0) {
    throw new FlierDocError(errors);
  }
}

/** Derives a full palette from a primary and an accent: grounds tinted by primary, ink, title, accent and soft pushed until they meet WCAG AA; throws FlierDocError on a colour that is not #rrggbb. */
export function customPalette(spec: CustomPalette): Palette {
  assertColours(spec);
  const tone = spec.tone ?? PaletteTone.Light;
  const grounds = groundsOf(spec.primary, tone);
  const away = tone === PaletteTone.Dark ? WHITE : BLACK;
  const ink = readable(mix(spec.primary, away, INK_MIX), grounds, { away, min: AA_TEXT });
  return {
    ...grounds,
    ink,
    title: readable(spec.primary, grounds, { away, min: AA_TEXT }),
    accent: readable(spec.accent, grounds, { away, min: AA_GRAPHIC }),
    soft: readable(mix(ink, grounds.background, SOFT_MIX), grounds, { away, min: AA_GRAPHIC }),
  };
}

/** The palette a doc draws with: its custom palette when set, otherwise the preset it names. */
export function paletteOf(doc: FlierDoc): Palette {
  return doc.customPalette ? customPalette(doc.customPalette) : PALETTES[doc.palette];
}
