import { HTMLContextElement } from '@mcastiello/html-context';
import type { WebComponentEventOf } from '@mcastiello/html-context';
import { PropsContext } from '../contexts/index.js';
import type { PixiContext } from '../contexts/index.js';
import {
  parseProperty,
  parseStyleProperty,
  toAttribute,
  toProperty,
} from '../utils/scene.js';

type ContextEventName = Parameters<
  HTMLContextElement<PixiContext>['addEventListener']
>[0];
const observedAttributes = ['id', 'class', 'style', 'hidden'];

/**
 * Base element that resolves scene properties from the DOM and inherits the
 * canvas context.
 */
export class PixiBaseComponent<
  Props extends object = Record<string, unknown>,
> extends HTMLContextElement<PixiContext> {
  #props: Props = {} as Props;
  readonly #overrides = new Map<object, object>();
  #observer?: MutationObserver;
  #active = false;
  #styleSignature?: string;
  #computed?: CSSStyleDeclaration;
  #properties?: PropsContext;
  protected incomingContext?: PixiContext;

  /** Lists attributes that need an immediate refresh outside the mutation observer. */
  static get observedAttributes() {
    return observedAttributes;
  }

  /** Returns the explicitly assigned JavaScript properties. */
  get props(): Props {
    return this.#props;
  }
  /**
   * Replaces the explicitly assigned JavaScript properties and refreshes the
   * element.
   */
  set props(value: Props) {
    this.#props = { ...value };
    this.refresh();
  }

  /**
   * Combines CSS custom properties, HTML attributes, JavaScript properties, and
   * temporary overrides in order.
   */
  get effectiveProps(): Props {
    return Object.assign(
      this.#styleProperties(),
      this.#attributeProperties(),
      this.#props,
      ...this.#overrides.values(),
    ) as Props;
  }

  /**
   * Converts scene attributes to JavaScript values while excluding DOM styling
   * attributes.
   */
  #attributeProperties() {
    return Object.fromEntries(
      [...this.attributes]
        .filter(({ name }) => {
          return name !== 'class' && name !== 'style' && name !== 'id';
        })
        .map(({ name, value }) => {
          return [toProperty(name), parseProperty(value)];
        }),
    );
  }

  /** Reads the public Pixi CSS custom properties into the property object. */
  #styleProperties() {
    const css = this.#computed;
    if (!css) {
      return {};
    }
    return Object.fromEntries(
      Array.from(css)
        .filter((name) => {
          return (
            name.startsWith('--pixi-') && !name.startsWith('--pixi-layout-')
          );
        })
        .map((name) => {
          return [
            toProperty(name.slice('--pixi-'.length)),
            parseStyleProperty(css.getPropertyValue(name)),
          ];
        }),
    );
  }

  /** Applies or removes a temporary property override owned by a scene controller. */
  setPropOverrides(owner: object, values?: object) {
    if (values) {
      this.#overrides.set(owner, values);
    } else {
      this.#overrides.delete(owner);
    }
    this.refresh();
  }

  /** Returns the most recently measured CSS declaration. */
  protected get computedStyles() {
    return this.#computed;
  }

  /** Reads one property using the element's precedence rules and a default value. */
  protected value<K extends keyof Props & string>(
    key: K,
    fallback?: Props[K],
  ): Props[K] | undefined;
  /** Reads a property that a subclass defines outside its declared property type. */
  protected value<T>(key: string, fallback?: T): T | undefined;
  /** Resolves a property from its highest-priority source. */
  protected value<T>(key: string, fallback?: T): T | undefined {
    const explicit = this.#overrides.size
      ? Object.assign({}, this.#props, ...this.#overrides.values())
      : this.#props;
    const value = (explicit as Record<string, T>)[key];
    if (value !== undefined) {
      return value;
    }
    const attributeName = toAttribute(key);
    const attribute = this.getAttribute(attributeName);
    if (attribute !== null) {
      return parseProperty(attribute) as T;
    }
    const css = this.#computed
      ?.getPropertyValue('--pixi-' + attributeName)
      .trim();
    if (css) {
      return parseStyleProperty(css) as T;
    }
    return fallback;
  }

  /** Provides the child elements with this element's scoped scene context. */
  protected contextForChildren(context: PixiContext): PixiContext {
    this.#properties = new PropsContext(
      context.rendering.canvas,
      (owner, values) => {
        return this.setPropOverrides(owner, values);
      },
    );
    return { ...context, props: this.#properties };
  }

  /** Connects the element to its scene and starts its runtime subscriptions. */
  connectedCallback() {
    this.incomingContext = this.parentContext;
    super.connectedCallback();
    if (this.incomingContext) {
      this.context = this.contextForChildren(this.incomingContext);
      this.incomingContext.rendering.canvas.registerClient(this);
    }
    this.#active = true;
    this.#observeProps();
    this.refresh();
  }

  /** Watches non-observed attributes and direct text or child changes. */
  #observeProps() {
    this.#observer = new MutationObserver((records) => {
      if (
        records.some((record) => {
          return this.#isPropMutation(record);
        })
      ) {
        this.refresh();
      }
    });
    this.#observer.observe(this, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  /** Determines whether a mutation can change this element's properties. */
  #isPropMutation({ type, attributeName, target }: MutationRecord) {
    // Observed attributes already went through attributeChangedCallback.
    if (target === this) {
      return (
        type !== 'attributes' ||
        !observedAttributes.includes(attributeName ?? '')
      );
    }
    return type === 'characterData' && target.parentNode === this;
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.#active = false;
    this.incomingContext?.rendering.canvas.unregisterClient(this);
    this.#observer?.disconnect();
    this.#observer = undefined;
    this.context = undefined;
    super.disconnectedCallback();
    this.incomingContext = undefined;
    this.#properties = undefined;
    this.#computed = undefined;
    this.#styleSignature = undefined;
  }

  /** Refreshes the element in response to an observed attribute update. */
  attributeChangedCallback(
    name: string,
    previous: string | null,
    current: string | null,
  ) {
    super.attributeChangedCallback(name, previous, current);
    if (previous !== current) {
      this.refresh();
    }
  }

  /** Reads the current styles and immediately applies the resulting properties. */
  refresh() {
    if (!this.#active) {
      return;
    }
    this.#styleSignature = this.#readStyles();
    this.#publishProps();
  }

  /** Publishes the effective properties and invokes the element's update hook. */
  #publishProps() {
    this.#properties?.publish(this.effectiveProps);
    this.applyProps();
  }

  /**
   * Caches computed styles and returns a signature of the values that affect
   * the scene.
   */
  #readStyles() {
    this.#computed = this.ownerDocument.defaultView?.getComputedStyle(this);
    const css = this.#computed;
    return [
      css?.display,
      css?.visibility,
      css?.left,
      css?.top,
      css?.width,
      css?.height,
      css?.transform,
      css?.transformOrigin,
      css?.opacity,
      css?.zIndex,
      css?.cursor,
      css?.overflow,
      css?.color,
      css?.fontFamily,
      css?.fontSize,
      css?.fontWeight,
      css?.fontStyle,
      css?.letterSpacing,
      css?.textAlign,
      css?.lineHeight,
      css?.whiteSpace,
      css?.backgroundColor,
      ...Array.from(css ?? [])
        .filter((name) => {
          return name.startsWith('--pixi-');
        })
        .map((name) => {
          return name + ':' + css?.getPropertyValue(name);
        }),
    ].join('|');
  }

  /** Refreshes properties when styles change and runs the frame hook. */
  sceneFrame(elapsed: number) {
    const signature = this.#readStyles();
    if (signature !== this.#styleSignature) {
      this.#styleSignature = signature;
      this.#publishProps();
    }
    this.onFrame(elapsed);
  }

  /** Runs after the canvas draws a frame. Subclasses can override this hook. */
  sceneRendered() {}

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {}
  /** Updates the element during a scene frame. */
  protected onFrame(_elapsed: number) {}

  /** Dispatches a Pixi-prefixed custom event with the supplied detail. */
  emit<T>(name: string, detail: T) {
    this.dispatchEvent(new CustomEvent('pixi-' + name, { detail }));
  }

  /** Registers a listener for a DOM or context event. */
  addEventListener<Event extends ContextEventName>(
    type: Event,
    listener: (event: WebComponentEventOf<Event, PixiContext>) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  /** Registers a listener for a DOM event by name. */
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ): void;
  /** Forwards a listener to the base context element. */
  addEventListener(
    type: string,
    listener: unknown,
    options?: boolean | AddEventListenerOptions,
  ): void {
    if (listener) {
      super.addEventListener(
        type as ContextEventName,
        listener as EventListener,
        options,
      );
    }
  }

  /** Removes a registered DOM or context event listener. */
  removeEventListener<Event extends ContextEventName>(
    type: Event,
    listener: (event: WebComponentEventOf<Event, PixiContext>) => void,
    options?: boolean | EventListenerOptions,
  ): void;
  /** Removes a listener for a DOM event by name. */
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions,
  ): void;
  /** Forwards a listener to the base context element. */
  removeEventListener(
    type: string,
    listener: unknown,
    options?: boolean | EventListenerOptions,
  ): void {
    if (listener) {
      super.removeEventListener(
        type as ContextEventName,
        listener as EventListener,
        options,
      );
    }
  }
}
