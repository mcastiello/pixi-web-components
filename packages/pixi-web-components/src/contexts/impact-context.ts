import type { Container } from 'pixi.js';
import type { PixiCanvas } from '../components/pixi-canvas.js';
import type { Area, ImpactContextItem } from '../types/index.js';
import { StoreContext } from './store-context.js';

type Item = ImpactContextItem<Container>;

/** Returns whether two open rectangles overlap, excluding touching edges. */
function areasOverlap(first: Area, second: Area): boolean {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

/** Returns whether an item is the target itself or one of its native descendants. */
function belongsTo(item: Container, target: Container): boolean {
  for (
    let ancestor: Container | null = item;
    ancestor;
    ancestor = ancestor.parent
  ) {
    if (ancestor === target) {
      return true;
    }
  }
  return false;
}

/** Tracks scene bounds for collision checks. */
export class ImpactContext extends StoreContext<{ items: Item[] }> {
  /** Creates an empty collision registry for the canvas. */
  constructor(canvas: PixiCanvas) {
    super(canvas, { items: [] });
  }

  /** Returns the items currently registered for collision detection. */
  get items() {
    return this.state.items;
  }

  /** Replaces a registered item's collision bounds and filter when they change. */
  updateItem(item: Item) {
    const previous = this.items.find((candidate) => {
      return candidate.item === item.item;
    });
    const { area } = item;
    if (
      previous?.className === item.className &&
      previous.filter === item.filter &&
      previous.area.x === area.x &&
      previous.area.y === area.y &&
      previous.area.width === area.width &&
      previous.area.height === area.height
    ) {
      return;
    }
    this.replace({
      items: [
        ...this.items.filter((candidate) => {
          return candidate.item !== item.item;
        }),
        item,
      ],
    });
  }

  /** Unregisters a native object from collision detection. */
  removeItem(item: Item | Container) {
    const target = 'item' in item ? item.item : item;
    if (
      this.items.some((entry) => {
        return entry.item === target;
      })
    ) {
      this.replace({
        items: this.items.filter((entry) => {
          return entry.item !== target;
        }),
      });
    }
  }

  /** Returns sorted collision class names for overlapping eligible objects. */
  impactDetection(item: Container): string[] {
    const source = this.items.find((candidate) => {
      return candidate.item === item;
    });
    if (!source) {
      return [];
    }
    const filter = source.filter.map((name) => {
      return name.toLowerCase();
    });
    return this.items
      .filter(({ item: candidate, className, area }) => {
        if (filter.length && !filter.includes(className.toLowerCase())) {
          return false;
        }
        return !belongsTo(candidate, item) && areasOverlap(area, source.area);
      })
      .map(({ className }) => {
        return className;
      })
      .sort();
  }
}
