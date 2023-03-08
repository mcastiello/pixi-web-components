import { Rect } from "../types";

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
      x: rect.x - container.x,
      y: rect.y - container.y,
      width: rect.width,
      height: rect.height,
    };
  }
};
