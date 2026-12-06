import { createHash } from 'node:crypto';
import { FormatId, LayoutId, render, validateFlierDoc, type FlierDoc, type TextShadow } from '../index';
import { rgbaOf } from '../layout/textShadow';
import { docFor, withoutIncludes } from '../testing/docs';
import { recordText, type DrawnText } from '../testing/drawnText';
import { asPoster, fixtureImage, newCanvas, pixels } from '../testing/fixture';

const assets = { dancers: fixtureImage() };
const FOOTER = 'Ismini';
const DARK: TextShadow = { color: '#000000', opacity: 0.5, blur: 0.1, offsetX: 0.04, offsetY: 0.06 };

function baseDoc(): FlierDoc {
  const doc = withoutIncludes(docFor(LayoutId.PictureRight, FormatId.Story));
  return { ...doc, blocks: { ...doc.blocks, footer: FOOTER } };
}

function drawn(doc: FlierDoc): DrawnText[] {
  const canvas = newCanvas();
  return recordText(canvas, () => render(doc, assets, asPoster(canvas)));
}

function footerOf(doc: FlierDoc): DrawnText | undefined {
  return drawn(doc).find((t) => t.text === FOOTER);
}

describe('rgbaOf', () => {
  it('with #ff8000 at opacity 0.5, returns rgba(255, 128, 0, 0.5)', () => {
    const hex = '#ff8000';

    const rgba = rgbaOf(hex, 0.5);

    expect(rgba).toBe('rgba(255, 128, 0, 0.5)');
  });
});

describe('render with textShadow', () => {
  it('with no textShadow, draws every text with no shadow blur or offset', () => {
    const doc = baseDoc();

    const texts = drawn(doc);

    expect(texts.every((t) => t.shadow.blur === 0 && t.shadow.offsetX === 0 && t.shadow.offsetY === 0)).toBe(true);
  });

  it('with a flier-wide shadow, draws the footer with blur and offsets in em of its size', () => {
    const doc = { ...baseDoc(), textShadow: DARK };

    const footer = footerOf(doc);

    expect([footer?.shadow.blur, footer?.shadow.offsetX, footer?.shadow.offsetY]).toEqual([
      expect.closeTo(DARK.blur * (footer?.size ?? 0), 1),
      expect.closeTo(DARK.offsetX * (footer?.size ?? 0), 1),
      expect.closeTo(DARK.offsetY * (footer?.size ?? 0), 1),
    ]);
  });

  it('with a flier-wide black shadow at opacity 0.5, draws a half-transparent black shadow colour', () => {
    const doc = { ...baseDoc(), textShadow: DARK };

    const footer = footerOf(doc);

    expect(footer?.shadow.color.replace(/\s/g, '')).toMatch(/^rgba\(0,0,0,0?\.50*\)$/);
  });

  it('with a footer shadow of opacity 0 over a flier-wide shadow, draws the footer with no shadow', () => {
    const doc: FlierDoc = { ...baseDoc(), textShadow: DARK, lineStyles: { footer: { shadow: { ...DARK, opacity: 0 } } } };

    const footer = footerOf(doc);

    expect(footer?.shadow.blur).toBe(0);
  });

  it('with a footer shadow over a flier-wide shadow, draws the footer with its own blur', () => {
    const own: TextShadow = { ...DARK, blur: 0.3 };
    const doc: FlierDoc = { ...baseDoc(), textShadow: DARK, lineStyles: { footer: { shadow: own } } };

    const footer = footerOf(doc);

    expect(footer?.shadow.blur).toBeCloseTo(own.blur * (footer?.size ?? 0), 1);
  });

  it('with a shadow on the title only, draws the footer after it with no shadow', () => {
    const doc: FlierDoc = { ...baseDoc(), lineStyles: { title: { shadow: DARK } } };

    const footer = footerOf(doc);

    expect(footer?.shadow.blur).toBe(0);
  });

  it('with an opacity above 1, rejects the doc', () => {
    const doc = { ...baseDoc(), textShadow: { ...DARK, opacity: 1.5 } };

    const result = validateFlierDoc(doc);

    expect(result.ok).toBe(false);
  });

  it('with a flier-wide shadow on picture-right story, draws the shadowed pixels', () => {
    const canvas = newCanvas();

    render({ ...docFor(LayoutId.PictureRight, FormatId.Story), textShadow: DARK }, assets, asPoster(canvas));

    expect(createHash('sha256').update(pixels(canvas)).digest('hex')).toMatchSnapshot();
  });
});
