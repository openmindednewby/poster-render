import { readdirSync } from 'fs';
import { join } from 'path';
import { GlobalFonts } from '@napi-rs/canvas';

const FONT_DIR = join(__dirname, 'fonts');
const FONT_FILE = /\.ttf$/;

/** Registers every bundled open-licence theme font so text measures the same on every platform. */
export function registerThemeFonts(): void {
  readdirSync(FONT_DIR)
    .filter((file) => FONT_FILE.test(file))
    .forEach((file) => GlobalFonts.registerFromPath(join(FONT_DIR, file)));
}

registerThemeFonts();
