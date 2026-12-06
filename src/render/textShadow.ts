import type { ShadowOp } from '../layout/textShadow';
import type { PosterContext } from '../types';

const NO_SHADOW = 'rgba(0, 0, 0, 0)';

/** Sets the canvas shadow for the next text drawn. */
export function setShadow(ctx: PosterContext, shadow: ShadowOp): void {
  ctx.shadowColor = shadow.color;
  ctx.shadowBlur = shadow.blur;
  ctx.shadowOffsetX = shadow.offsetX;
  ctx.shadowOffsetY = shadow.offsetY;
}

/** Turns the canvas shadow off again. */
export function clearShadow(ctx: PosterContext): void {
  setShadow(ctx, { color: NO_SHADOW, blur: 0, offsetX: 0, offsetY: 0 });
}
