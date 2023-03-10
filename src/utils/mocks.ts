import "geometry-polyfill";
import "jest-canvas-mock";

export const getMockedResizeObserver = () => {
  class MockedResizeObserver implements ResizeObserver {
    observers: Element[] = [];

    static mocks: MockedResizeObserver[] = [];

    callback: ResizeObserverCallback;
    constructor(callback: ResizeObserverCallback) {
      this.callback = callback;
      MockedResizeObserver.mocks.push(this);
    }
    observe = jest.fn((target: Element) => {
      this.observers.push(target);
    });
    unobserve = jest.fn((target: Element) => {
      this.observers.splice(this.observers.indexOf(target), 1);
    });

    disconnect = jest.fn();
  }

  (window["ResizeObserver"] as unknown) = MockedResizeObserver;

  return MockedResizeObserver;
};

HTMLElement.prototype.getBoundingClientRect = function () {
  const rect = new DOMRect();
  const styles = getComputedStyle(this);
  rect.x = Number(styles.left.replace("px", ""));
  rect.y = Number(styles.top.replace("px", ""));
  rect.width = Number(styles.width.replace("px", ""));
  rect.height = Number(styles.height.replace("px", ""));

  return rect;
};
