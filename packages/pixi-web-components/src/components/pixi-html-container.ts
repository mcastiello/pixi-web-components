import type { PixiHtmlContainerProps } from '../props/index.js';
import { Overflow } from '../types/index.js';
import { PixiBaseComponent } from './pixi-base-component.js';

/** Aligns HTML content to the transform of a native Pixi display object. */
export class PixiHtmlContainer extends PixiBaseComponent<PixiHtmlContainerProps> {
  #signature = '';

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    this.sceneMeasure();
  }

  /** Maps the parent position, transform, and bounds into DOM styles. */
  sceneMeasure() {
    const context = this.incomingContext;
    const parent = context?.parent;
    if (!parent || !parent.transform) {
      return;
    }
    const { transform, width, height, left, top } = parent;
    const overflow = this.value('overflow', Overflow.All);
    const retina =
      context.rendering.canvas.props.retina ??
      context.rendering.canvas.hasAttribute('retina');
    const scale = retina ? 0.5 : 1;
    const signature = [
      transform.join(','),
      width,
      height,
      left,
      top,
      overflow,
      retina,
    ].join('|');
    if (signature === this.#signature) {
      return;
    }
    this.#signature = signature;
    const [a, b, c, d, x, y] = transform;
    Object.assign(this.style, {
      width: width + 'px',
      height: height + 'px',
      left: left * scale + 'px',
      top: top * scale + 'px',
      transform: `matrix(${[a, b, c, d, x, y]
        .map((value) => {
          return value * scale;
        })
        .join(',')})`,
      overflowX:
        overflow === Overflow.None || overflow === Overflow.Vertical
          ? 'hidden'
          : 'visible',
      overflowY:
        overflow === Overflow.None || overflow === Overflow.Horizontal
          ? 'hidden'
          : 'visible',
    });
  }
}
