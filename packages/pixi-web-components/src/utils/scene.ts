import { Matrix } from 'pixi.js';
import type { Container, PointData } from 'pixi.js';
import type { Key } from '../types/index.js';

/** Returns the supplied identifier or creates a new UUID. */
export function createId(id?: string): string {
  return id ?? globalThis.crypto.randomUUID();
}

/** Returns the native scene object from either a Pixi object or its DOM wrapper. */
export function getElement<T extends Container>(item: T | { element: T }): T {
  return 'element' in item ? item.element : item;
}

/** Converts an optional native anchor into signed horizontal and vertical offsets. */
export function getRelativePosition(
  item?: Container & { anchor?: PointData },
): [number, number] {
  return [-(item?.anchor?.x ?? 0), -(item?.anchor?.y ?? 0)];
}

/**
 * Creates a Pixi transform matrix from translation, pivot, scale, rotation, and
 * skew.
 */
export function getTransformMatrix(
  x = 0,
  y = 0,
  pivotX = 0,
  pivotY = 0,
  scaleX = 1,
  scaleY = 1,
  rotation = 0,
  skewX = 0,
  skewY = 0,
): Matrix {
  return new Matrix().setTransform(
    x,
    y,
    pivotX,
    pivotY,
    scaleX,
    scaleY,
    rotation,
    skewX,
    skewY,
  );
}

/** Finds the first matching ancestor across light DOM and shadow boundaries. */
export function findPixiAncestor<T extends Element>(
  element: Element,
  predicate: (ancestor: Element) => ancestor is T,
): T | undefined {
  let node: Node | null = element;
  while (node) {
    node = node instanceof ShadowRoot ? node.host : node.parentNode;
    if (node instanceof Element && predicate(node)) {
      return node;
    }
  }
}

/** Checks the requested modifiers after the key name has matched. */
function hasMatchingModifiers(key: Key, event: KeyboardEvent): boolean {
  return (
    typeof key === 'string' ||
    ((key.alt === undefined || key.alt === event.altKey) &&
      (key.control === undefined || key.control === event.ctrlKey) &&
      (key.shift === undefined || key.shift === event.shiftKey))
  );
}

/**
 * Watches requested keys and returns a function that removes the keyboard
 * listeners.
 */
export function watchKeyboard(
  keys: readonly Key[],
  listener: (pressed: readonly boolean[]) => void,
  target: Window = window,
): () => void {
  let pressed = keys.map(() => {
    return false;
  });
  listener(pressed);
  const update = (event: KeyboardEvent, isPressed: boolean) => {
    const next = pressed.slice();
    let matched = false;
    keys.forEach((key, index) => {
      const keyName = typeof key === 'string' ? key : key.key;
      if (event.key !== keyName) {
        return;
      }
      // A modifier may be released before its key, so clear keys that were
      // pressed anyway.
      if (hasMatchingModifiers(key, event) || (!isPressed && pressed[index])) {
        matched = true;
        next[index] = isPressed;
      }
    });
    if (matched) {
      event.preventDefault();
    }
    if (
      next.some((value, index) => {
        return value !== pressed[index];
      })
    ) {
      pressed = next;
      listener(pressed);
    }
  };
  const keydown = (event: KeyboardEvent) => {
    return update(event, true);
  };
  const keyup = (event: KeyboardEvent) => {
    return update(event, false);
  };
  const blur = () => {
    if (pressed.some(Boolean)) {
      pressed = keys.map(() => {
        return false;
      });
      listener(pressed);
    }
  };
  target.addEventListener('keydown', keydown);
  target.addEventListener('keyup', keyup);
  target.addEventListener('blur', blur);
  return () => {
    target.removeEventListener('keydown', keydown);
    target.removeEventListener('keyup', keyup);
    target.removeEventListener('blur', blur);
  };
}

/** Decodes a DOM attribute value as JSON, a presence flag, or plain text. */
export function parseProperty(value: string): unknown {
  if (value === '') {
    return true;
  }
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/** Decodes a CSS property, converting pixel lengths to numbers. */
export function parseStyleProperty(value: string): unknown {
  const trimmed = value.trim();
  return /^-?(?:\d+(?:\.\d+)?|\.\d+)px$/.test(trimmed)
    ? Number.parseFloat(trimmed)
    : parseProperty(trimmed);
}

/** Converts a camel-case property name into a kebab-case attribute name. */
export function toAttribute(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => {
    return '-' + letter.toLowerCase();
  });
}

/** Converts a kebab-case attribute name into a camel-case property name. */
export function toProperty(name: string): string {
  return name.replace(/-([a-z])/g, (_, letter: string) => {
    return letter.toUpperCase();
  });
}

/** Returns the added, removed, and changed property values. */
export function changedProps<Props extends object>(
  previous: Props | undefined,
  props: Props,
): Partial<Props> {
  const keys = new Set([
    ...Object.keys(previous ?? {}),
    ...Object.keys(props),
  ] as (keyof Props)[]);
  return Object.fromEntries(
    [...keys]
      .filter((key) => {
        return previous?.[key] !== props[key];
      })
      .map((key) => {
        return [key, props[key]];
      }),
  ) as Partial<Props>;
}
