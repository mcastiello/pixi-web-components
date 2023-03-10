import { Container } from "pixi.js";
import { PixiDisplayObject } from "./PixiDisplayObject";
import { getMockedResizeObserver } from "../utils/mocks";
import { waitFor } from "@testing-library/dom";
import { ChildAddedEvent, ChildRemovedEvent } from "../utils";
import { PixiEvents } from "../types";

describe("PixiDisplayObject", () => {
  const element = new Container();
  const child = new Container();
  const tag = "pixi-element";

  const MockedResizeObserver = getMockedResizeObserver();

  class PixiElement extends PixiDisplayObject<Container> {
    constructor() {
      super(element);
    }
  }

  if (!customElements.get(tag)) {
    customElements.define(tag, PixiElement);
  }
  beforeEach(() => {
    MockedResizeObserver.mocks.length = 0;
    Array.from(document.body.children).forEach((child) =>
      document.body.removeChild(child)
    );
  });

  test("Should create a DisplayObject based on the styles", async () => {
    const object = document.createElement(tag) as PixiElement;

    document.body.append(object);

    object.setAttribute("id", "test");

    object.style.width = "100px";
    object.style.height = "200px";
    object.style.opacity = "0.5";
    object.style.transform =
      "matrix3d(0.906308, 0, -0.422618, 0, 0.0733869, 0.984808, 0.157379, 0, 0.416198, -0.173648, 0.892539, 0, 0, 0, 0, 1)";
    object.style.transformOrigin = "10px 40px";
    object.style.zIndex = "6";

    await waitFor(() => {
      expect(element.name).toEqual("test");
      expect(element.alpha).toEqual(0.5);
      expect(element.pivot).toEqual(element.pivot.clone().set(10, 40));
      expect(element.zIndex).toEqual(6);
      expect(element.transform.localTransform.toArray(true).join()).toEqual(
        [
          0.9063079953193665, 0, 0, 0.07338690012693405, 0.9848080277442932, 0,
          -11.998556137084961, -39.39231872558594, 1,
        ].join()
      );
    });
  });

  test("Should add and remove children", () => {
    const object = document.createElement(tag) as PixiElement;
    const childCallback = jest.fn();

    document.body.addEventListener(PixiEvents.ChildAdded, childCallback);
    document.body.addEventListener(PixiEvents.ChildRemoved, childCallback);
    document.body.append(object);

    expect(childCallback).toBeCalledWith(new ChildAddedEvent(element));

    object.dispatchEvent(new ChildAddedEvent(child));

    expect(element.children.includes(child)).toBe(true);

    object.dispatchEvent(new ChildRemovedEvent(child));

    expect(element.children.includes(child)).toBe(false);

    document.body.removeChild(object);

    expect(childCallback).toBeCalledWith(new ChildRemovedEvent(element));
  });
});
