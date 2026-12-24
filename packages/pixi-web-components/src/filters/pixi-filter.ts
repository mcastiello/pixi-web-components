import type { Container, Filter } from 'pixi.js';
import { PixiBaseComponent } from '../components/pixi-base-component.js';
import type { AbstractFilterProps } from '../props/index.js';
import { updateFilterProps } from '../utils/properties.js';
import { findPixiAncestor } from '../utils/scene.js';

export interface PixiFilterOptions<
  T extends Filter,
> extends AbstractFilterProps {
  item?: T;
}

type FilterHost = HTMLElement & { element?: Container; stage?: Container };

const hostFilters = new WeakMap<FilterHost, Set<{ syncTarget(): void }>>();
const attachments = new WeakMap<
  Container,
  Map<Filter, { count: number; owned: boolean }>
>();

/** Finds the nearest DOM ancestor that can own a native filter. */
function filterHost(element: HTMLElement): FilterHost | undefined {
  return findPixiAncestor(element, (ancestor): ancestor is FilterHost => {
    const host = ancestor as FilterHost;
    return (
      typeof host.stage?.addChild === 'function' ||
      typeof host.element?.addChild === 'function'
    );
  });
}

/** Attaches a shared filter and records whether the component owns its attachment. */
function attachFilter(target: Container, filter: Filter): void {
  let filters = attachments.get(target);
  if (!filters) {
    attachments.set(target, (filters = new Map()));
  }
  const entry = filters.get(filter);
  if (entry) {
    entry.count++;
    return;
  }
  // Preserve filters that were already attached by code outside this component.
  const registered = target.filters ?? [];
  const owned = !registered.includes(filter);
  if (owned) {
    target.filters = [...registered, filter];
  }
  filters.set(filter, { count: 1, owned });
}

/** Releases an attachment after its final owning component disconnects. */
function detachFilter(target: Container, filter: Filter): void {
  const filters = attachments.get(target);
  const entry = filters?.get(filter);
  if (!entry) {
    return;
  }
  entry.count--;
  if (entry.count > 0) {
    return;
  }
  filters?.delete(filter);
  if (entry.owned && !target.destroyed && target.filters?.includes(filter)) {
    target.filters = target.filters.filter((item) => {
      return item !== filter;
    });
  }
}

/** Rebinds filters after a display element swaps its backing Pixi object. */
export function refreshPixiFilters(host: FilterHost): void {
  hostFilters.get(host)?.forEach((filter) => {
    return filter.syncTarget();
  });
}

/**
 * Attaches an externally supplied native filter or a built-in filter to its DOM
 * parent.
 */
export class PixiFilter<
  T extends Filter = Filter,
  Props extends PixiFilterOptions<T> = PixiFilterOptions<T>,
> extends PixiBaseComponent<Props> {
  #element?: T;
  #defaults?: Required<AbstractFilterProps>;
  #host?: FilterHost;
  #target?: Container;
  #ownsFilter = false;

  /** Returns the currently active native filter. */
  get element(): T | undefined {
    return this.#element;
  }

  /** Returns the externally configured filter, when supplied. */
  get item(): T | undefined {
    return this.props.item;
  }

  /** Supplies a native filter without transferring ownership to the element. */
  set item(item: T | undefined) {
    this.props = { ...this.props, item };
  }

  /** Returns the filter configured by the caller. */
  protected createFilter(): T | undefined {
    return this.props.item;
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps(): void {
    const nativeFilter = this.props.item;
    if (
      !this.#element ||
      (this.#ownsFilter
        ? nativeFilter !== undefined
        : nativeFilter !== this.#element)
    ) {
      this.#releaseFilter();
      this.#element = this.createFilter();
      this.#ownsFilter =
        this.#element !== undefined && nativeFilter === undefined;
      const item = this.#element;
      if (item) {
        this.#defaults = {
          autoFit: item.clipToViewport,
          blendMode: item.blendMode,
          enabled: item.enabled,
          padding: item.padding,
          resolution: item.resolution,
        };
      }
    }

    const item = this.#element;
    const defaults = this.#defaults;
    if (!item || !defaults) {
      this.context?.rendering.update();
      return;
    }
    item.padding = defaults.padding;
    this.applyFilterOptions(item);
    updateFilterProps(item, {
      autoFit: this.value('autoFit', defaults.autoFit),
      blendMode: this.value('blendMode', defaults.blendMode),
      enabled: this.value('enabled', defaults.enabled),
      padding: this.value('padding', item.padding),
      resolution: this.value('resolution', defaults.resolution),
    });
    this.syncTarget();
    this.context?.rendering.update();
  }

  /**
   * Allows filter subclasses to set native options before the shared options
   * are applied.
   */
  protected applyFilterOptions(_item: T): void {}

  /** Resolves the current native target and preserves independently added filters. */
  syncTarget(): void {
    if (!this.isConnected || !this.#element) {
      return;
    }
    const host = filterHost(this);
    if (this.#host !== host) {
      this.#unregisterHost();
      this.#host = host;
      if (host) {
        let filters = hostFilters.get(host);
        if (!filters) {
          hostFilters.set(host, (filters = new Set()));
        }
        filters.add(this);
      }
    }
    const target = host?.stage ?? host?.element;
    if (target === this.#target) {
      return;
    }
    if (this.#target) {
      detachFilter(this.#target, this.#element);
    }
    this.#target = target;
    if (target && !target.destroyed) {
      attachFilter(target, this.#element);
    }
  }

  /** Stops tracking the enclosing host when the filter moves or disconnects. */
  #unregisterHost(): void {
    if (this.#host) {
      hostFilters.get(this.#host)?.delete(this);
    }
    this.#host = undefined;
  }

  /** Detaches this filter and destroys it only when this element owns it. */
  #releaseFilter(): void {
    if (this.#element && this.#target) {
      detachFilter(this.#target, this.#element);
    }
    if (this.#ownsFilter) {
      this.#element?.destroy();
    }
    this.#element = undefined;
    this.#target = undefined;
    this.#defaults = undefined;
    this.#ownsFilter = false;
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback(): void {
    this.#unregisterHost();
    this.#releaseFilter();
    this.context?.rendering.update();
    super.disconnectedCallback();
  }
}
