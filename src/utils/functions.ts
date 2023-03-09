import { Rect } from "../types";
import { ObservablePoint } from "pixi.js";

export const debounce = <Arguments extends unknown[]>(
  callback: (...args: Arguments) => void
): ((...args: Arguments) => void) => {
  let animationId: ReturnType<typeof requestAnimationFrame>;
  return (...args: Arguments) => {
    if (animationId) {
      cancelAnimationFrame(animationId);
    }
    animationId = requestAnimationFrame(() => callback(...args));
  };
};

export const calculatePosition = (element: HTMLElement): Rect | undefined => {
  if (element.parentElement) {
    const rect = element.getBoundingClientRect();
    const container = element.parentElement?.getBoundingClientRect();

    return {
      x: Math.round(rect.x - container.x),
      y: Math.round(rect.y - container.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    };
  }
};

export const parseBooleanValue = (value: string, current: boolean): boolean => {
  return value === "true" ? true : value === "false" ? false : current;
};

export const parseEnumeratedValue = <EnumeratedValue extends string>(
  value: string,
  options: EnumeratedValue[],
  current: EnumeratedValue
): EnumeratedValue => {
  return options.includes(value as EnumeratedValue)
    ? (value as EnumeratedValue)
    : current;
};

export const parseNumericValue = (value: string, current: number): number => {
  return !isNaN(Number(value)) ? Number(value) : current;
};

export const parsePointValue = (
  value: string,
  current: ObservablePoint
): ObservablePoint => {
  const point = current.clone();
  const [x = NaN, y = NaN] = value
    .split(" ")
    .map((val) => Number(val.replace("px", "")));

  if (!isNaN(x) && !isNaN(y)) {
    point.set(x, y);
  }

  return point;
};
