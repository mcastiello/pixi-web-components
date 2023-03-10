import "geometry-polyfill";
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
