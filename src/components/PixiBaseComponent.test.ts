import { PixiBaseComponent } from "./PixiBaseComponent";
import { MonitoredAttributes } from "../types";
import { Animation } from "../utils";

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

  if (!customElements.get(tag)) {
    customElements.define(tag, PixiBaseComponent);
  }

  const style = document.createElement("style");
  style.innerHTML = `
  .${className} {
    position: relative;
    display: block;
    left: ${position};
    top: ${position};
    width: ${size};
    height: ${size};
  }`;
  document.head.append(style);

  test("Computed styles are calculated when a class is applied", () => {
    const element = document.createElement(tag) as PixiBaseComponent;

    expect(element.style).toBeUndefined();

    document.body.append(element);

    expect(element.style).not.toBeUndefined();
    expect(element.position).not.toBeUndefined();
    expect(element.style.left).toEqual("");
    expect(element.style.top).toEqual("");
    expect(element.style.width).toEqual("");
    expect(element.style.height).toEqual("");

    element.setAttribute(MonitoredAttributes.Class, className);

    jest.advanceTimersToNextTimer();

    expect(element.style.left).toEqual(position);
    expect(element.style.top).toEqual(position);
    expect(element.style.width).toEqual(size);
    expect(element.style.height).toEqual(size);

    document.body.removeChild(element);

    expect(element.style).toBeUndefined();
    expect(element.position).toBeUndefined();
  });

  test("Computed styles are calculated when a style is applied", () => {
    const element = document.createElement(tag) as PixiBaseComponent;

    expect(element.style).toBeUndefined();

    document.body.append(element);

    expect(element.style).not.toBeUndefined();
    expect(element.style.left).toEqual("");

    element.setAttribute(MonitoredAttributes.Class, className);

    jest.advanceTimersToNextTimer();

    element.setAttribute(MonitoredAttributes.Style, `left: ${movePosition}`);

    jest.advanceTimersToNextTimer();

    expect(element.style.left).toEqual(movePosition);

    document.body.removeChild(element);

    expect(element.style).toBeUndefined();
  });

  test("Computed styles are calculated when an animation runs", () => {
    const element = document.createElement(tag) as PixiBaseComponent;
    const play = jest.spyOn(Animation.prototype, "play");
    const stop = jest.spyOn(Animation.prototype, "stop");

    expect(element.style).toBeUndefined();

    document.body.append(element);

    expect(element.style).not.toBeUndefined();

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
