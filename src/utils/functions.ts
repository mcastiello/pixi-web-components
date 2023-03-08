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
