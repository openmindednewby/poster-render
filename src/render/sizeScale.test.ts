import { FormatId, LayoutId, render, type FlierDoc, type LineStyle } from '../index';
import { docFor } from '../testing/docs';
import { recordText } from '../testing/drawnText';
import { asPoster, fixtureImage, newCanvas } from '../testing/fixture';

const assets = { dancers: fixtureImage() };
const FOOTER = 'with Jimmy & Ismini';

function footerSize(style?: LineStyle): number {
  const base = docFor(LayoutId.PictureRight, FormatId.Story);
  const doc: FlierDoc = { ...base, rows: { ...base.rows, textWidth: 120 }, ...(style === undefined ? {} : { lineStyles: { footer: style } }) };
  const canvas = newCanvas();
  const drawn = recordText(canvas, () => render(doc, assets, asPoster(canvas)));
  return drawn.filter((t) => t.text === FOOTER).reduce((max, t) => Math.max(max, t.size), 0);
}

describe('render with a sizeScale on a fitted line', () => {
  it('with a footer squeezed to fit and a sizeScale of 1.01, draws it within 2% of its unscaled size', () => {
    const plain = footerSize();

    const scaled = footerSize({ sizeScale: 1.01 });

    expect(Math.abs(scaled / plain - 1)).toBeLessThan(0.02);
  });

  it('with a footer squeezed to fit and a sizeScale of 1, draws it at its unscaled size', () => {
    const plain = footerSize();

    const scaled = footerSize({ sizeScale: 1 });

    expect(scaled).toBeCloseTo(plain, 3);
  });
});
