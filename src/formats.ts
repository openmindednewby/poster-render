import { FormatId } from './enums/FormatId';
import type { Rect } from './types';

export interface FormatSize {
  width: number;
  height: number;
  safe?: Rect;
}

export const FORMAT_SIZES: Readonly<Record<FormatId, FormatSize>> = {
  [FormatId.Story]: { width: 1080, height: 1920 },
  [FormatId.Post]: { width: 1080, height: 1350 },
  [FormatId.Square]: { width: 1080, height: 1080 },
  [FormatId.Phone]: { width: 1170, height: 2532 },
  [FormatId.Desktop]: { width: 2560, height: 1440 },
  [FormatId.FbCover]: { width: 1640, height: 624, safe: { x: 410, y: 156, w: 820, h: 312 } },
  [FormatId.FbEvent]: { width: 1920, height: 1005 },
  [FormatId.Profile]: { width: 320, height: 320, safe: { x: 47, y: 47, w: 226, h: 226 } },
};
