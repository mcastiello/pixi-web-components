import { FillGradient, Text } from 'pixi.js';
import type { Container, TextStyleOptions } from 'pixi.js';
import { isSprite } from '../props/index.js';
import type { PixiTextProps } from '../props/index.js';
import {
  BlendModes,
  defaultTextStyle,
  TextAlign,
  TextGradient,
} from '../types/index.js';
import type { TextStyle } from '../types/index.js';
import { updateGraphicsProps, updateSpriteProps } from '../utils/properties.js';
import { PixiDisplayObject } from './pixi-display-object.js';
import type { RenderTexture } from 'pixi.js';

/** Converts library text styles to the format used by PixiJS. */
export function toPixiTextStyle(style: TextStyle): TextStyleOptions {
  const {
    dropShadow,
    dropShadowAlpha,
    dropShadowAngle,
    dropShadowBlur,
    dropShadowColor,
    dropShadowDistance,
    fill,
    fillGradientStops,
    fillGradientType,
    fontWeight,
    lineJoin,
    miterLimit,
    stroke,
    strokeThickness,
    ...plainStyle
  } = style;
  const gradient = fillGradientStops?.length
    ? new FillGradient({
        type: 'linear',
        end:
          fillGradientType === TextGradient.LinearVertical
            ? { x: 0, y: 1 }
            : { x: 1, y: 0 },
        colorStops: fillGradientStops.map((color, index, stops) => {
          return { color, offset: index / Math.max(1, stops.length - 1) };
        }),
      })
    : undefined;
  return {
    ...plainStyle,
    fontWeight: fontWeight?.toLowerCase() as TextStyleOptions['fontWeight'],
    fill: gradient ?? fill,
    dropShadow: dropShadow
      ? {
          alpha: dropShadowAlpha,
          angle: dropShadowAngle,
          blur: dropShadowBlur,
          color: dropShadowColor,
          distance: dropShadowDistance,
        }
      : false,
    stroke: strokeThickness
      ? { color: stroke, width: strokeThickness, join: lineJoin, miterLimit }
      : undefined,
  };
}

/** Renders text in the scene or supplies a text texture to a parent sprite. */
export class PixiText extends PixiDisplayObject<Text, PixiTextProps> {
  #style = '';
  #dirtyTexture = true;
  #texture?: RenderTexture;

  /** Creates a native Pixi text object. */
  constructor() {
    super(new Text());
  }

  /** Identifies when the parent expects the text as a sprite texture. */
  #textureMode() {
    const parent = this.incomingContext?.parent.parent;
    return parent && isSprite(parent);
  }

  /** Returns the display parent when the text renders directly in the scene. */
  protected get sceneParent(): Container | undefined {
    return this.#textureMode() ? undefined : super.sceneParent;
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    const value = String(
      this.props.children ??
        [...this.childNodes]
          .filter((node) => {
            return node.nodeType === Node.TEXT_NODE;
          })
          .map((node) => {
            return node.textContent;
          })
          .join(''),
    );
    if (value !== this.element.text) {
      this.element.text = value;
      this.#dirtyTexture = true;
    }
    this.#updateTextStyle();
    super.applyProps();
    updateSpriteProps(this.element, {
      anchorX: this.value('alignX') ?? this.value('anchorX', 0),
      anchorY: this.value('alignY') ?? this.value('anchorY', 0),
      roundPixels: this.value('roundPixels', false),
    });
    updateGraphicsProps(this.element, {
      blendMode: this.value('blendMode', BlendModes.Normal),
      tint: this.value('tint', 0xffffff),
    });
  }

  /** Applies changes to text-specific CSS and explicit Pixi text style options. */
  #updateTextStyle() {
    const css = this.computedStyles;
    const style: TextStyle = { ...defaultTextStyle };
    if (css?.color) {
      style.fill = css.color;
    }
    if (css?.fontFamily) {
      style.fontFamily = css.fontFamily;
    }
    if (css?.fontSize) {
      style.fontSize = Number.parseFloat(css.fontSize);
    }
    if (css?.fontWeight) {
      style.fontWeight = css.fontWeight as TextStyle['fontWeight'];
    }
    if (css?.fontStyle) {
      style.fontStyle = css.fontStyle as TextStyle['fontStyle'];
    }
    if (css?.whiteSpace) {
      style.whiteSpace = css.whiteSpace as TextStyle['whiteSpace'];
    }
    if (
      css?.textAlign === TextAlign.Left ||
      css?.textAlign === TextAlign.Center ||
      css?.textAlign === TextAlign.Right
    ) {
      style.align = css.textAlign as TextStyle['align'];
    }
    const letterSpacing = Number.parseFloat(css?.letterSpacing ?? '');
    const lineHeight = Number.parseFloat(css?.lineHeight ?? '');
    if (Number.isFinite(letterSpacing)) {
      style.letterSpacing = letterSpacing;
    }
    if (Number.isFinite(lineHeight)) {
      style.lineHeight = lineHeight;
    }
    Object.assign(style, this.value('style'));
    const signature = JSON.stringify(style);
    if (signature !== this.#style) {
      this.#style = signature;
      this.element.style = toPixiTextStyle(style);
      this.#dirtyTexture = true;
    }
  }

  /** Synchronizes the element with the measured scene geometry. */
  sceneMeasure() {
    const context = this.incomingContext;
    if (context && this.#textureMode() && this.#dirtyTexture) {
      const { width, height } = this.element.getLocalBounds();
      const next = context.rendering.getTexture(
        this.element,
        Math.max(1, Math.ceil(width)),
        Math.max(1, Math.ceil(height)),
      );
      if (next) {
        this.#dirtyTexture = false;
        context.texture.textureUpdate(context, this, next);
        this.#texture?.destroy(true);
        this.#texture = next;
      }
    } else if (context) {
      const alignX = this.value('alignX');
      const alignY = this.value('alignY');
      if (alignX !== undefined) {
        this.element.x =
          context.parent.width * alignX + (this.value('x', 0) ?? 0);
      }
      if (alignY !== undefined) {
        this.element.y =
          context.parent.height * alignY + (this.value('y', 0) ?? 0);
      }
    }
    super.sceneMeasure();
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    const context = this.incomingContext;
    if (context && this.#textureMode()) {
      context.texture.textureUpdate(context, this);
    }
    this.#texture?.destroy(true);
    this.#texture = undefined;
    this.#dirtyTexture = true;
    super.disconnectedCallback();
  }
}
