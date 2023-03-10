import { getMockedResizeObserver } from "../utils/mocks";
import { initialiseTags } from "../utils/init";
import { PixiElements, PixiEvents } from "../types";
import { PixiContainer } from "./PixiContainer";
import { Container } from "pixi.js";

describe("PixiContainer", () => {
  const MockedResizeObserver = getMockedResizeObserver();
  initialiseTags();

  beforeEach(() => {
    MockedResizeObserver.mocks.length = 0;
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
});
