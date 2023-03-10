import { PixiBaseComponent } from "./PixiBaseComponent";
import { MonitoredAttributes } from "../types";
import { Animation } from "../utils";
import { getMockedResizeObserver } from "../utils/mocks";

jest.useFakeTimers();
describe("PixiBaseComponent", () => {
  const tag = "test-base-component";
  const positionValue = 5;
  const movePositionValue = 10;
  const sizeValue = 10;
  const position = `${positionValue}px`;
  const movePosition = `${movePositionValue}px`;
  const size = `${sizeValue}px`;
  const className = "rect";

  getMockedResizeObserver();

  if (!customElements.get(tag)) {
    customElements.define(tag, PixiBaseComponent);
  }

  const style = document.createElement("style");
  style.innerHTML = `
  .${className} {
    position: relative;
    left: ${position};
    top: ${position};
    width: ${size};
    height: ${size};
  }`;
  document.head.append(style);
  beforeEach(() => {
    Array.from(document.body.children).forEach((child) =>
      document.body.removeChild(child)
    );
  });

  test("Computed styles are calculated when a class is applied", () => {
    const element = document.createElement(tag) as PixiBaseComponent;

    expect(element.styles).toBeUndefined();

    document.body.append(element);

    expect(element.styles).not.toBeUndefined();
    expect(element.position).not.toBeUndefined();
    expect(element.styles.left).toEqual("");
    expect(element.styles.top).toEqual("");
    expect(element.styles.width).toEqual("");
    expect(element.styles.height).toEqual("");

    element.setAttribute(MonitoredAttributes.Class, className);

    jest.advanceTimersToNextTimer();

    expect(element.styles.left).toEqual(position);
    expect(element.styles.top).toEqual(position);
    expect(element.styles.width).toEqual(size);
    expect(element.styles.height).toEqual(size);

    document.body.removeChild(element);

    expect(element.styles).toBeUndefined();
    expect(element.position).toBeUndefined();
  });

  test("Computed styles are calculated when a style is applied", () => {
    const element = document.createElement(tag) as PixiBaseComponent;

    expect(element.styles).toBeUndefined();

    document.body.append(element);

    expect(element.styles).not.toBeUndefined();
    expect(element.styles.left).toEqual("");

    element.setAttribute(MonitoredAttributes.Class, className);

    jest.advanceTimersToNextTimer();

    element.setAttribute(MonitoredAttributes.Style, `left: ${movePosition}`);

    jest.advanceTimersToNextTimer();

    expect(element.styles.left).toEqual(movePosition);

    document.body.removeChild(element);

    expect(element.styles).toBeUndefined();
  });

  test("Computed styles are calculated when an animation runs", () => {
    const element = document.createElement(tag) as PixiBaseComponent;
    const play = jest.spyOn(Animation.prototype, "play");
    const stop = jest.spyOn(Animation.prototype, "stop");

    expect(element.styles).toBeUndefined();

    document.body.append(element);

    expect(element.styles).not.toBeUndefined();

    element.setAttribute(MonitoredAttributes.Class, className);

    jest.advanceTimersToNextTimer();

    element.dispatchEvent(new CustomEvent("animationstart"));
    element.dispatchEvent(new CustomEvent("animationcancel"));
    element.dispatchEvent(new CustomEvent("animationend"));
    element.dispatchEvent(new CustomEvent("transitionstart"));
    element.dispatchEvent(new CustomEvent("transitioncancel"));
    element.dispatchEvent(new CustomEvent("transitionend"));
    jest.advanceTimersToNextTimer();

    expect(play).toBeCalledTimes(2);
    expect(stop).toBeCalledTimes(4);

    document.body.removeChild(element);
  });
});
