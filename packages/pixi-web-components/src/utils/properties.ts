import { Rectangle } from 'pixi.js';
import type {
  AlphaFilter,
  BlurFilter,
  Container,
  Filter,
  NoiseFilter,
  PointData,
  TilingSprite,
} from 'pixi.js';
import type {
  AllFilterProps,
  GraphicsPropsType,
  SpritePropsType,
  TilingSpritePropsType,
} from '../props/index.js';
import { BlendModesMap, CursorType, GenericProps } from '../types/index.js';
import type { Events, EventListener, GenericType } from '../types/index.js';

/** Applies only supplied position, transform, and dimension values. */
function updateTransform(item: Container, props: GenericType) {
  const {
    x,
    y,
    pivotX,
    pivotY,
    scaleX,
    scaleY,
    skewX,
    skewY,
    width,
    height,
    rotation,
    angle,
  } = props;
  if (x !== undefined) {
    item.x = x;
  }
  if (y !== undefined) {
    item.y = y;
  }
  if (pivotX !== undefined) {
    item.pivot.x = pivotX;
  }
  if (pivotY !== undefined) {
    item.pivot.y = pivotY;
  }
  if (scaleX !== undefined) {
    item.scale.x = scaleX;
  }
  if (scaleY !== undefined) {
    item.scale.y = scaleY;
  }
  if (skewX !== undefined) {
    item.skew.x = skewX;
  }
  if (skewY !== undefined) {
    item.skew.y = skewY;
  }
  if (rotation !== undefined) {
    item.rotation = rotation;
  } else if (angle !== undefined) {
    item.angle = angle;
  }
  if (width !== undefined) {
    item.width = width;
  }
  if (height !== undefined) {
    item.height = height;
  }
}

/** Applies supplied display properties without overwriting omitted native settings. */
export function updateDisplayProps(item: Container, props: GenericType) {
  updateTransform(item, props);
  if (props.alpha !== undefined) {
    item.alpha = props.alpha;
  }
  if (props.visible !== undefined) {
    item.visible = props.visible;
  }
  if (props.name !== undefined) {
    item.label = props.name;
  }
  if (props.zIndex !== undefined) {
    item.zIndex = props.zIndex;
  }
  if (props.sortableChildren !== undefined) {
    item.sortableChildren = props.sortableChildren;
  }
  if (props.interactive !== undefined) {
    item.eventMode = props.interactive ? 'static' : 'passive';
  }
  if (props.cursor !== undefined || props.buttonMode !== undefined) {
    item.cursor =
      props.cursor ??
      (props.buttonMode ? CursorType.Pointer : CursorType.Default);
  }
  updateDisplayAreas(item, props);
}

/** Updates or clears areas explicitly present on the element properties. */
function updateDisplayAreas(item: Container, props: GenericType) {
  // Omitted areas leave native settings untouched. Explicit undefined clears them.
  if (GenericProps.FilterArea in props) {
    const area = props.filterArea;
    item.filterArea = area
      ? new Rectangle(area.x, area.y, area.width, area.height)
      : undefined;
  }
  if (GenericProps.HitArea in props) {
    const area = props.hitArea;
    item.hitArea = area
      ? new Rectangle(area.x, area.y, area.width, area.height)
      : null;
  }
}

/** Updates the sprite anchor and pixel alignment. */
export function updateSpriteProps(
  item: { anchor: PointData; roundPixels: boolean },
  props: SpritePropsType,
) {
  if (props.anchorX !== undefined) {
    item.anchor.x = props.anchorX;
  }
  if (props.anchorY !== undefined) {
    item.anchor.y = props.anchorY;
  }
  if (props.roundPixels !== undefined) {
    item.roundPixels = props.roundPixels;
  }
}

/** Applies tint and the selected Pixi blend mode. */
export function updateGraphicsProps(item: Container, props: GraphicsPropsType) {
  if (props.tint !== undefined) {
    item.tint = props.tint;
  }
  if (props.blendMode !== undefined) {
    item.blendMode = BlendModesMap.get(props.blendMode) ?? 'normal';
  }
}

/** Updates the repeated texture offset, scale, and sampling options. */
export function updateTilingSpriteProps(
  item: TilingSprite,
  props: TilingSpritePropsType,
) {
  if (props.tileScaleX !== undefined) {
    item.tileScale.x = props.tileScaleX;
  }
  if (props.tileScaleY !== undefined) {
    item.tileScale.y = props.tileScaleY;
  }

  // The texture repeats at its scaled size in the sprite coordinate system.
  if (props.tileX !== undefined) {
    const repeatWidth = Math.abs(item.texture.width * item.tileScale.x);
    item.tilePosition.x = repeatWidth ? props.tileX % repeatWidth : props.tileX;
  }
  if (props.tileY !== undefined) {
    const repeatHeight = Math.abs(item.texture.height * item.tileScale.y);
    item.tilePosition.y = repeatHeight
      ? props.tileY % repeatHeight
      : props.tileY;
  }
  if (props.clampMargin !== undefined) {
    item.clampMargin = props.clampMargin;
  }
  if (props.uvRespectAnchor !== undefined) {
    item.applyAnchorToTexture = props.uvRespectAnchor;
  }
}

/** Applies shared and filter-specific options to a native Pixi filter. */
export function updateFilterProps(item: Filter, props: AllFilterProps) {
  if (props.autoFit !== undefined) {
    item.clipToViewport = props.autoFit;
  }
  if (props.blendMode !== undefined) {
    item.blendMode =
      typeof props.blendMode === 'number'
        ? (BlendModesMap.get(props.blendMode) ?? 'normal')
        : props.blendMode;
  }
  if (props.enabled !== undefined) {
    item.enabled = props.enabled;
  }
  if (props.padding !== undefined) {
    item.padding = props.padding;
  }
  if (props.resolution !== undefined) {
    item.resolution = props.resolution;
  }
  if ('alpha' in props && props.alpha !== undefined) {
    (item as AlphaFilter).alpha = props.alpha;
  }
  if ('blur' in props && props.blur !== undefined) {
    (item as BlurFilter).strength = props.blur;
  }
  if ('blurX' in props && props.blurX !== undefined) {
    (item as BlurFilter).strengthX = props.blurX;
  }
  if ('blurY' in props && props.blurY !== undefined) {
    (item as BlurFilter).strengthY = props.blurY;
  }
  if ('quality' in props && props.quality !== undefined) {
    (item as BlurFilter).quality = props.quality;
  }
  if ('repeatEdgePixels' in props && props.repeatEdgePixels !== undefined) {
    (item as BlurFilter).repeatEdgePixels = props.repeatEdgePixels;
  }
  if ('noise' in props && props.noise !== undefined) {
    (item as NoiseFilter).noise = props.noise;
  }
  if ('seed' in props && props.seed !== undefined) {
    (item as NoiseFilter).seed = props.seed;
  }
}

const filterAttachments = new WeakMap<
  Container,
  Map<Filter, { count: number; owned: boolean }>
>();

/** Registers a filter on a native parent and returns an idempotent release function. */
export function attachPixiFilter(
  parent: Container,
  filter: Filter,
  update?: () => void,
): () => void {
  let attachments = filterAttachments.get(parent);
  if (!attachments) {
    attachments = new Map();
    filterAttachments.set(parent, attachments);
  }
  // Share one native filter across wrappers and leave externally installed
  // filters in place.
  const existing = attachments.get(filter);
  const filters = parent.filters ?? [];
  const attachment = existing ?? { count: 0, owned: !filters.includes(filter) };
  attachments.set(filter, attachment);
  if (attachment.count++ === 0 && attachment.owned) {
    parent.filters = [...filters, filter];
    update?.();
  }
  let active = true;
  return () => {
    if (!active) {
      return;
    }
    active = false;
    if (--attachment.count > 0) {
      return;
    }
    attachments.delete(filter);
    if (
      !parent.destroyed &&
      attachment.owned &&
      parent.filters?.includes(filter)
    ) {
      parent.filters = parent.filters.filter((value) => {
        return value !== filter;
      });
      update?.();
    }
  };
}

/** Subscribes a wrapper-owned listener and returns a function that removes it. */
export function listenToPixiEvent(
  item: Container,
  event: Events,
  callback: EventListener,
) {
  const listener: EventListener = (...args) => {
    return callback(...args);
  };
  item.on(event, listener);
  return () => {
    item.off(event, listener);
  };
}
