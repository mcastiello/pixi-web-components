import { Container, Matrix } from 'pixi.js';
import { ParentContext } from '../contexts/index.js';
import type { PixiContext } from '../contexts/index.js';
import type { PixiDisplayObjectProps } from '../props/index.js';
import { refreshPixiFilters } from '../filters/index.js';
import { Events } from '../types/index.js';
import type { GenericEventType, GenericType } from '../types/index.js';
import { listenToPixiEvent, updateDisplayProps } from '../utils/properties.js';
import { PixiBaseComponent } from './pixi-base-component.js';

const callbackNames: Record<Events, keyof GenericEventType> = {
  [Events.Click]: 'onClick',
  [Events.MouseDown]: 'onMouseDown',
  [Events.MouseMove]: 'onMouseMove',
  [Events.MouseOut]: 'onMouseOut',
  [Events.MouseOver]: 'onMouseOver',
  [Events.MouseUp]: 'onMouseUp',
  [Events.MouseUpOutside]: 'onMouseUpOutside',
  [Events.PointerCancel]: 'onPointerCancel',
  [Events.PointerDown]: 'onPointerDown',
  [Events.PointerMove]: 'onPointerMove',
  [Events.PointerOut]: 'onPointerOut',
  [Events.PointerOver]: 'onPointerOver',
  [Events.PointerTap]: 'onPointerTap',
  [Events.PointerUp]: 'onPointerUp',
  [Events.PointerUpOutside]: 'onPointerUpOutside',
  [Events.RemovedFrom]: 'onRemovedFrom',
  [Events.RightClick]: 'onRightClick',
  [Events.RightDown]: 'onRightDown',
  [Events.RightUp]: 'onRightUp',
  [Events.RightUpOutside]: 'onRightUpOutside',
  [Events.Tap]: 'onTap',
  [Events.TouchCancel]: 'onTouchCancel',
  [Events.TouchEnd]: 'onTouchEnd',
  [Events.TouchEndOutside]: 'onTouchEndOutside',
  [Events.TouchMove]: 'onTouchMove',
  [Events.TouchStart]: 'onTouchStart',
  [Events.Added]: 'onAdded',
  [Events.Removed]: 'onRemoved',
  [Events.ChildAdded]: 'onChildAdded',
};

/** Reads the numeric portion of a computed CSS value, if one is present. */
function parseCssNumber(value?: string): number | undefined {
  const parsed = Number.parseFloat(value ?? '');
  return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Keeps a native Pixi display object attached and synchronized with its Web
 * Component.
 */
export class PixiDisplayObject<
  Item extends Container = Container,
  Props extends object = PixiDisplayObjectProps<Item>,
> extends PixiBaseComponent<Props> {
  #element: Item;
  readonly #ownsElement: boolean;
  #parent?: ParentContext;
  #attachedTo?: Container;
  #expectedParent?: Container;
  #subscriptions: (() => void)[] = [];
  #collidingClasses: string[] = [];
  #previousDimensions: { width?: number; height?: number } = {};
  #nativeDefaults?: GenericType;
  #controlledProperties = new Set<keyof GenericType>();
  #hasCssTransform = false;

  /** Initializes the display wrapper with the supplied element or a new container. */
  constructor(element?: Item) {
    super();
    this.#ownsElement = element !== undefined;
    this.#element = element ?? (new Container() as Item);
  }

  /** Returns the native Pixi object used by this element. */
  get element() {
    return this.#element;
  }

  /** Returns the explicitly supplied native display object. */
  get item() {
    return (this.props as Partial<PixiDisplayObjectProps<Item>>).item;
  }
  /** Assigns a native display object through the regular property update path. */
  set item(item: Item | undefined) {
    this.props = { ...this.props, item };
  }

  /** Returns the native container selected by the enclosing scene context. */
  protected get sceneParent(): Container | undefined {
    return this.incomingContext?.parent.parent;
  }

  /** Forwards native Pixi events to property callbacks and DOM listeners. */
  #listenToEvents() {
    for (const event of Object.values(Events)) {
      this.#subscriptions.push(
        listenToPixiEvent(this.element, event, (...args) => {
          const callback = (this.props as GenericEventType)[
            callbackNames[event]
          ];
          if (typeof callback === 'function') {
            (callback as (...values: unknown[]) => void)(...args);
          }
          this.emit(
            event === Events.ChildAdded ? 'child-added' : event,
            args[0],
          );
        }),
      );
    }
  }

  /** Provides the child elements with this element's scoped scene context. */
  protected contextForChildren(context: PixiContext): PixiContext {
    this.#parent = new ParentContext(context.rendering.canvas, this.element);
    return { ...super.contextForChildren(context), parent: this.#parent };
  }

  /** Connects the element to its scene and starts its runtime subscriptions. */
  connectedCallback() {
    this.#listenToEvents();
    super.connectedCallback();
    this.#attachToScene();
    this.sceneMeasure();
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.incomingContext?.impact.removeItem(this.element);
    this.#detachFromScene();
    for (const unsubscribe of this.#subscriptions.splice(0)) {
      unsubscribe();
    }
    const props = this.props as PixiDisplayObjectProps<Item>;
    if (props.destroyOnUnmount) {
      const item = this.element;
      queueMicrotask(() => {
        if (!this.isConnected && !item.destroyed) {
          item.destroy();
        }
      });
    }
    this.incomingContext?.rendering.update();
    super.disconnectedCallback();
    this.#parent = undefined;
    this.#collidingClasses = [];
  }

  /**
   * Attaches the native object at its DOM sibling position when the wrapper
   * owns the link.
   */
  #attachToScene() {
    const parent = this.sceneParent;
    if (parent === this.#expectedParent) {
      return;
    }
    this.#detachFromScene();
    this.#expectedParent = parent;
    if (!parent || parent === this.element.parent || this.element.destroyed) {
      return;
    }
    parent.allowChildren = true;
    // Only scene siblings that have mounted can define an insertion position.
    let nextSibling = this.nextElementSibling;
    while (
      nextSibling &&
      (!(nextSibling instanceof PixiDisplayObject) ||
        nextSibling.element.parent !== parent)
    ) {
      nextSibling = nextSibling.nextElementSibling;
    }
    if (nextSibling instanceof PixiDisplayObject) {
      parent.addChildAt(
        this.element,
        parent.getChildIndex(nextSibling.element),
      );
    } else {
      parent.addChild(this.element);
    }
    this.#attachedTo = parent;
    this.incomingContext?.rendering.update();
  }

  /** Removes only the parent link created by this wrapper. */
  #detachFromScene() {
    if (this.#attachedTo && this.element.parent === this.#attachedTo) {
      this.#attachedTo.removeChild(this.element);
    }
    this.#attachedTo = undefined;
    this.#expectedParent = undefined;
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    const props = this.effectiveProps as PixiDisplayObjectProps<Item>;
    const item = props.item;
    if (item && item !== this.element && !item.destroyed) {
      this.#replaceElement(item, props.destroyOnUnmount);
    }
    if (this.element.destroyed) {
      return;
    }

    const css = this.computedStyles;
    const hadCssTransform = this.#hasCssTransform;
    this.#hasCssTransform = !!css?.transform && css.transform !== 'none';
    this.#nativeDefaults ??= this.#readNativeDefaults();
    const display = this.#displayProperties(props);
    this.#restoreNativeProperties(display, hadCssTransform);
    updateDisplayProps(this.element, display);
    this.#applyCssTransform(css);
    refreshPixiFilters(this);
    this.incomingContext?.rendering.update();
  }

  /**
   * Switches the native object and reattaches descendant display objects before
   * cleanup.
   */
  #replaceElement(item: Item, destroyPrevious?: boolean) {
    const previous = this.element;
    this.#detachFromScene();
    this.incomingContext?.impact.removeItem(previous);
    for (const unsubscribe of this.#subscriptions.splice(0)) {
      unsubscribe();
    }
    this.#element = item;
    this.#nativeDefaults = undefined;
    this.#controlledProperties.clear();
    this.#hasCssTransform = false;
    this.#listenToEvents();
    this.#attachToScene();
    this.sceneMeasure();
    // Reattach descendants before the previous native element can be destroyed.
    for (const child of this.querySelectorAll('*')) {
      if (
        child instanceof PixiDisplayObject &&
        child.element.parent === previous
      ) {
        child.#attachToScene();
      }
    }
    if (destroyPrevious) {
      previous.destroy();
    }
    this.emit('element-change', { previous, current: item });
  }

  /**
   * Captures the properties to restore if control returns to a supplied native
   * object.
   */
  #readNativeDefaults(): GenericType {
    const target = this.element;
    return {
      x: target.x,
      y: target.y,
      alpha: target.alpha,
      name: target.label,
      rotation: target.rotation,
      angle: target.angle,
      pivotX: target.pivot.x,
      pivotY: target.pivot.y,
      scaleX: target.scale.x,
      scaleY: target.scale.y,
      skewX: target.skew.x,
      skewY: target.skew.y,
      visible: target.visible,
      zIndex: target.zIndex,
      cursor: target.cursor as GenericType['cursor'],
    };
  }

  /** Resolves dimensions explicitly set by the element or its computed CSS. */
  protected get displaySize() {
    return {
      width: this.value<number>(
        'width',
        parseCssNumber(this.computedStyles?.width) || undefined,
      ),
      height: this.value<number>(
        'height',
        parseCssNumber(this.computedStyles?.height) || undefined,
      ),
    };
  }

  /** Resolves Pixi display options from the declaration and its computed CSS. */
  #displayProperties(props: PixiDisplayObjectProps<Item>): GenericType {
    const css = this.computedStyles;
    const readProperty = <Key extends keyof GenericType & string>(
      key: Key,
      defaultValue?: GenericType[Key],
    ) => {
      return this.value<GenericType[Key]>(key, defaultValue);
    };
    const opacity = parseCssNumber(css?.opacity);
    const defaultZero = this.#ownsElement ? 0 : undefined;
    const defaultOne = this.#ownsElement ? 1 : undefined;
    const defaultFalse = this.#ownsElement ? false : undefined;
    const angle = readProperty('angle');
    const display: GenericType = {
      x: readProperty('x', parseCssNumber(css?.left) || defaultZero),
      y: readProperty('y', parseCssNumber(css?.top) || defaultZero),
      alpha: readProperty(
        'alpha',
        opacity === 1 || opacity === undefined ? defaultOne : opacity,
      ),
      name: readProperty(
        'name',
        this.id || (this.#ownsElement ? this.localName : undefined),
      ),
      zIndex: readProperty(
        'zIndex',
        parseCssNumber(css?.zIndex) ?? defaultZero,
      ),
      pivotX: readProperty('pivotX', defaultZero),
      pivotY: readProperty('pivotY', defaultZero),
      scaleX: readProperty('scaleX', defaultOne),
      scaleY: readProperty('scaleY', defaultOne),
      skewX: readProperty('skewX', defaultZero),
      skewY: readProperty('skewY', defaultZero),
      angle,
      rotation: readProperty(
        'rotation',
        angle === undefined ? defaultZero : undefined,
      ),
      visible:
        css?.display === 'none' || css?.visibility === 'hidden' || this.hidden
          ? false
          : readProperty('visible', this.#ownsElement ? true : undefined),
      interactive: readProperty('interactive', defaultFalse),
      cursor: readProperty(
        'cursor',
        css?.cursor && css.cursor !== 'auto'
          ? (css.cursor as GenericType['cursor'])
          : undefined,
      ),
      buttonMode: readProperty('buttonMode', defaultFalse),
      sortableChildren: readProperty('sortableChildren', defaultFalse),
      ...this.displaySize,
    };
    if ('hitArea' in props || this.#ownsElement) {
      display.hitArea = props.hitArea;
    }
    if ('filterArea' in props || this.#ownsElement) {
      display.filterArea = props.filterArea;
    }
    if (
      this.#previousDimensions.width !== undefined &&
      display.width === undefined
    ) {
      display.scaleX ??= 1;
    }
    if (
      this.#previousDimensions.height !== undefined &&
      display.height === undefined
    ) {
      display.scaleY ??= 1;
    }
    this.#previousDimensions = { width: display.width, height: display.height };
    return display;
  }

  /** Restores native defaults when the wrapper stops controlling those properties. */
  #restoreNativeProperties(display: GenericType, hadCssTransform: boolean) {
    if (this.#ownsElement || !this.#nativeDefaults) {
      return;
    }

    // When a declaration is removed, only restore properties this wrapper
    // previously controlled.
    const defaults = this.#nativeDefaults;
    const controlled = new Set(
      (Object.keys(display) as (keyof GenericType)[]).filter((key) => {
        return display[key] !== undefined;
      }),
    );
    for (const key of this.#controlledProperties) {
      if (!controlled.has(key) && defaults[key] !== undefined) {
        Object.assign(display, { [key]: defaults[key] });
      }
    }
    this.#controlledProperties = controlled;
    if (!this.#hasCssTransform && !hadCssTransform) {
      return;
    }

    // Start from the native transform before applying a fresh CSS matrix for
    // this frame.
    display.x ??= defaults.x;
    display.y ??= defaults.y;
    display.pivotX ??= defaults.pivotX;
    display.pivotY ??= defaults.pivotY;
    display.scaleX ??= defaults.scaleX;
    display.scaleY ??= defaults.scaleY;
    display.skewX ??= defaults.skewX;
    display.skewY ??= defaults.skewY;
    if (display.angle === undefined) {
      display.rotation ??= defaults.rotation;
    }
  }

  /** Appends the browser's 2D transform around the CSS transform origin. */
  #applyCssTransform(css?: CSSStyleDeclaration) {
    if (!this.#hasCssTransform || !css || typeof DOMMatrix === 'undefined') {
      return;
    }
    const transform = new DOMMatrix(css.transform);
    if (!transform.is2D) {
      return;
    }

    this.element.updateLocalTransform();
    const local = this.element.localTransform.clone();
    const [originX, originY] = css.transformOrigin.split(' ').map((value) => {
      return Number.parseFloat(value) || 0;
    });
    // Translate the matrix so CSS rotation and scale pivot around transform-origin.
    const translateX =
      transform.e + originX - transform.a * originX - transform.c * originY;
    const translateY =
      transform.f + originY - transform.b * originX - transform.d * originY;
    local.append(
      new Matrix(
        transform.a,
        transform.b,
        transform.c,
        transform.d,
        translateX,
        translateY,
      ),
    );
    this.element.setFromMatrix(local);
  }

  /** Updates the element during a scene frame. */
  protected onFrame(elapsed: number) {
    this.#attachToScene();
    if (elapsed <= 0) {
      return;
    }
    const props = this.props as GenericEventType;
    props.onUpdate?.();
    this.emit('update', this.incomingContext?.animation.state);
    if (props.onUpdate) {
      this.incomingContext?.rendering.update();
    }
  }

  /** Notifies listeners that this display object has been rendered. */
  sceneRendered() {
    (this.props as GenericEventType).onAfterRender?.();
    this.emit('after-render', this.incomingContext?.rendering.state);
  }

  /** Synchronizes the element with the measured scene geometry. */
  sceneMeasure() {
    if (!this.#parent || this.element.destroyed) {
      return;
    }
    const parent = this.incomingContext?.parent;
    const { width, height } = this.#previousDimensions;
    this.#parent.measure(
      this.element,
      width ?? (this.element.width || parent?.width || 0),
      height ?? (this.element.height || parent?.height || 0),
    );
    const props = this.effectiveProps as PixiDisplayObjectProps<Item>;
    if (!props.detectImpacts) {
      this.incomingContext?.impact.removeItem(this.element);
      return;
    }
    const bounds = this.element.getBounds().rectangle;
    const area = props.impactArea;
    this.incomingContext?.impact.updateItem({
      item: this.element,
      area: {
        x: bounds.x + (area?.x ?? 0),
        y: bounds.y + (area?.y ?? 0),
        width: area?.width ?? bounds.width,
        height: area?.height ?? bounds.height,
      },
      className: props.impactClassName ?? this.element.label,
      filter: props.impactFilter ?? emptyImpactFilter,
    });
  }

  /** Publishes changes to the list of detected collision classes. */
  sceneCollisions() {
    if (!this.incomingContext) {
      return;
    }
    const next = this.incomingContext.impact.impactDetection(this.element);
    if (
      next.length === this.#collidingClasses.length &&
      next.every((name, index) => {
        return name === this.#collidingClasses[index];
      })
    ) {
      return;
    }
    this.#collidingClasses = next;
    if (!next.length) {
      return;
    }
    (this.props as PixiDisplayObjectProps<Item>).onImpact?.(next);
    this.emit('impact', next);
  }
}

const emptyImpactFilter: string[] = [];
