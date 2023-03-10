import { getMockedResizeObserver } from "../utils/mocks";
import { initialiseTags } from "../utils/init";
import { PixiElements, PixiEvents } from "../types";
import { PixiContainer } from "./PixiContainer";
import { Container, MaskData, Sprite } from "pixi.js";
import { waitFor } from "@testing-library/dom";

describe("PixiContainer", () => {
  const positionValue = 5;
  const sizeValue = 100;
  const position = `${positionValue}px`;
  const size = `${sizeValue}px`;
  const className = "container";
  const MockedResizeObserver = getMockedResizeObserver();

  const style = document.createElement("style");
  style.innerHTML = `
  .${className} {
    position: relative;
    overflow: hidden;
    left: ${position};
    top: ${position};
    width: ${size};
    height: ${size};
  }`;
  initialiseTags();
  document.head.append(style);

  beforeEach(() => {
    MockedResizeObserver.mocks.length = 0;
    Array.from(document.body.children).forEach((child) =>
      document.body.removeChild(child)
    );
  });

  test("Create a container element", () => {
    const container = document.createElement(
      PixiElements.Container
    ) as PixiContainer;
    const childCallback = jest.fn();

    document.body.addEventListener(PixiEvents.ChildAdded, childCallback);
    document.body.append(container);

    expect(childCallback).toBeCalled();

    const [event] = childCallback.mock.calls[0];

    expect(event.detail.element).toBeInstanceOf(Container);
  });

  test("Create a container element", async () => {
    const container = document.createElement(
      PixiElements.Container
    ) as PixiContainer;
    const childCallback = jest.fn();

    container.classList.add(className);
    document.body.addEventListener(PixiEvents.ChildAdded, childCallback);
    document.body.append(container);

    expect(childCallback).toBeCalled();

    const [event] = childCallback.mock.calls[0];
    const element = event?.detail?.element as Container;
    const mask = element?.mask as MaskData;
    const spriteMask = mask?.maskObject as Sprite;

    await waitFor(() => {
      expect(mask.enabled).toBe(true);
      expect(spriteMask.width).toEqual(sizeValue);
      expect(spriteMask.height).toEqual(sizeValue);
    });
  });
});
