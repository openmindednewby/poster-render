import { defaultLayoutFor, FORMAT_SIZES, FormatId, kizombaWorkshop, render, type FlierDoc, type Rect } from './index';
import { recordText, type DrawnText } from './testing/drawnText';
import { asPoster, fixtureImage, newCanvas, tallImage } from './testing/fixture';

const FLOOR_PX = 30;
const BASE = 1080;
const ROUNDING = 0.01;
const SOCIAL = [FormatId.FbCover, FormatId.FbEvent, FormatId.Profile];

interface Rendered {
  boxes: Rect[];
  texts: DrawnText[];
}

function renderExample(format: FormatId): Rendered {
  const doc: FlierDoc = { ...kizombaWorkshop, format, layout: defaultLayoutFor(format) };
  const canvas = newCanvas();
  let boxes: Rect[] = [];
  const texts = recordText(canvas, () => {
    boxes = render(doc, { dancers: tallImage(), logo: fixtureImage() }, asPoster(canvas)).textBoxes;
  });
  return { boxes, texts };
}

const safeOf = (format: FormatId): Rect => FORMAT_SIZES[format].safe ?? { x: 0, y: 0, w: FORMAT_SIZES[format].width, h: FORMAT_SIZES[format].height };

const outside = (b: Rect, s: Rect): boolean => b.x < s.x || b.y < s.y || b.x + b.w > s.x + s.w || b.y + b.h > s.y + s.h;

const crosses = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('render AC-20 social formats', () => {
  it.each(SOCIAL)('with the example doc on format %s, keeps every text box inside the safe area', (format) => {
    const safe = safeOf(format);

    const { boxes } = renderExample(format);

    expect(boxes.length).toBeGreaterThan(0);
    expect(boxes.filter((b) => outside(b, safe))).toEqual([]);
  });

  it.each(SOCIAL)('with the example doc on format %s, overlaps no two text boxes', (format) => {
    const { boxes } = renderExample(format);

    const pairs = boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => crosses(a, b)).map((b) => [a, b]));

    expect(pairs).toEqual([]);
  });

  it.each(SOCIAL)('with the example doc on format %s, draws no text run below 30px at story scale', (format) => {
    const floor = (FLOOR_PX * Math.min(FORMAT_SIZES[format].width, FORMAT_SIZES[format].height)) / BASE;

    const { texts } = renderExample(format);

    expect(Math.min(...texts.map((t) => t.size))).toBeGreaterThanOrEqual(floor - ROUNDING);
  });
});

describe('render AC-20 profile badge', () => {
  it('with the example doc on the profile format, leaves the details out and keeps the titles', () => {
    const { texts } = renderExample(FormatId.Profile);

    const drawn = texts.map((t) => t.text.trim().toUpperCase());

    expect(drawn).toContain('UPCOMING');
    expect(drawn.some((t) => t.includes('BAILEMOS'))).toBe(false);
  });
});
