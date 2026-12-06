import { createHash } from 'node:crypto';
import { contrastRatio } from './colour';
import { customPalette, paletteOf } from './customPalette';
import { FlierDocError, FormatId, LayoutId, PALETTES, PaletteId, PaletteTone, render, validateFlierDoc } from './index';
import { docFor } from './testing/docs';
import { asPoster, fixtureImage, newCanvas, pixels } from './testing/fixture';
import type { Palette } from './types';

const AA_TEXT = 4.5;
const AA_GRAPHIC = 3;

const SPECS = [
  { primary: '#1d6b5f', accent: '#f2b33d' },
  { primary: '#ffff00', accent: '#ffffff' },
  { primary: '#000000', accent: '#000000' },
  { primary: '#7a3cff', accent: '#ff4f81', tone: PaletteTone.Dark },
  { primary: '#ffffff', accent: '#ffff00', tone: PaletteTone.Dark },
];

function worstOn(palette: Palette, colour: string): number {
  return Math.min(...[palette.background, palette.tint, palette.card].map((ground) => contrastRatio(colour, ground)));
}

function hashOf(doc: unknown): string {
  const canvas = newCanvas();
  render(doc, { dancers: fixtureImage() }, asPoster(canvas));
  return createHash('sha256').update(pixels(canvas)).digest('hex');
}

describe('contrastRatio', () => {
  it('with black on white, returns 21', () => {
    const ratio = contrastRatio('#000000', '#ffffff');

    expect(ratio).toBeCloseTo(21, 5);
  });
});

describe('customPalette', () => {
  it.each(SPECS)('with %o, derives ink and title that meet AA text contrast on every ground', (spec) => {
    const palette = customPalette(spec);

    expect(worstOn(palette, palette.ink)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(worstOn(palette, palette.title)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  it.each(SPECS)('with %o, derives accent and soft that meet AA graphic contrast on every ground', (spec) => {
    const palette = customPalette(spec);

    expect(worstOn(palette, palette.accent)).toBeGreaterThanOrEqual(AA_GRAPHIC);
    expect(worstOn(palette, palette.soft)).toBeGreaterThanOrEqual(AA_GRAPHIC);
  });

  it('with a readable primary and accent, keeps both unchanged', () => {
    const palette = customPalette({ primary: '#1d6b5f', accent: '#8a4325' });

    expect(palette).toMatchObject({ title: '#1d6b5f', accent: '#8a4325' });
  });

  it('with the dark tone, puts a dark ground behind light ink', () => {
    const palette = customPalette({ primary: '#1d6b5f', accent: '#f2b33d', tone: PaletteTone.Dark });

    expect(contrastRatio(palette.background, '#000000')).toBeLessThan(contrastRatio(palette.ink, '#000000'));
  });
});

describe('customPalette input', () => {
  it.each([
    ['primary', { primary: 'teal', accent: '#f2b33d' }],
    ['accent', { primary: '#1d6b5f', accent: '#f2b33' }],
  ])('with a %s that is not #rrggbb, throws FlierDocError naming the field', (field, spec) => {
    const act = (): Palette => customPalette(spec);

    expect(act).toThrow(new FlierDocError([`customPalette.${field} must be a #rrggbb colour`]));
  });

  it('with a doc whose custom primary is not #rrggbb, paletteOf throws FlierDocError', () => {
    const doc = { ...docFor(LayoutId.PictureRight, FormatId.Story), customPalette: { primary: 'red', accent: '#f2b33d' } };

    const act = (): Palette => paletteOf(doc);

    expect(act).toThrow(FlierDocError);
  });
});

describe('paletteOf', () => {
  it('with no custom palette, returns the preset', () => {
    const doc = { ...docFor(LayoutId.PictureRight, FormatId.Story), palette: PaletteId.Sand };

    const palette = paletteOf(doc);

    expect(palette).toBe(PALETTES[PaletteId.Sand]);
  });

  it('with a custom palette, returns the derived palette instead of the preset', () => {
    const spec = { primary: '#1d6b5f', accent: '#f2b33d' };

    const palette = paletteOf({ ...docFor(LayoutId.PictureRight, FormatId.Story), customPalette: spec });

    expect(palette).toEqual(customPalette(spec));
  });
});

describe('render with a custom palette', () => {
  it('with a custom palette, draws different pixels from the preset', () => {
    const doc = docFor(LayoutId.PictureRight, FormatId.Story);
    const preset = hashOf(doc);

    const custom = hashOf({ ...doc, customPalette: { primary: '#1d6b5f', accent: '#f2b33d' } });

    expect(custom).not.toBe(preset);
  });
});

describe('validateFlierDoc customPalette', () => {
  it('with a colour that is not #rrggbb, reports the path', () => {
    const doc = { ...docFor(LayoutId.PictureRight, FormatId.Story), customPalette: { primary: 'teal', accent: '#f2b33d' } };

    const result = validateFlierDoc(doc);

    expect(result.ok ? [] : result.errors.join(';')).toContain('customPalette.primary');
  });

  it('with an unknown tone, rejects the doc', () => {
    const doc = { ...docFor(LayoutId.PictureRight, FormatId.Story), customPalette: { primary: '#1d6b5f', accent: '#f2b33d', tone: 'neon' } };

    const result = validateFlierDoc(doc);

    expect(result.ok).toBe(false);
  });
});
