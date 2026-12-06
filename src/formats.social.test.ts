import { FORMAT_SIZES, FormatId } from './index';

describe('FORMAT_SIZES social formats AC-19', () => {
  it.each([
    [FormatId.FbCover, 1640, 624],
    [FormatId.FbEvent, 1920, 1005],
    [FormatId.Profile, 320, 320],
  ])('with format %s, is %i by %i px', (format, width, height) => {
    const size = FORMAT_SIZES[format];

    expect([size.width, size.height]).toEqual([width, height]);
  });

  it('with the facebook cover, keeps an 820 by 312 safe area centred on the canvas', () => {
    const { safe } = FORMAT_SIZES[FormatId.FbCover];

    expect(safe).toEqual({ x: 410, y: 156, w: 820, h: 312 });
  });

  it('with the five existing formats, keeps their sizes unchanged', () => {
    const existing = [FormatId.Story, FormatId.Post, FormatId.Square, FormatId.Phone, FormatId.Desktop];

    const sizes = existing.map((f) => [FORMAT_SIZES[f].width, FORMAT_SIZES[f].height]);

    expect(sizes).toEqual([[1080, 1920], [1080, 1350], [1080, 1080], [1170, 2532], [2560, 1440]]);
  });
});
