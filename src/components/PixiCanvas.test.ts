import { ChildAddedEvent, ChildRemovedEvent } from "../utils";
import { MonitoredAttributes, PixiElements, PowerPreference } from "../types";
import { PixiCanvas } from "./PixiCanvas";
import { getMockedResizeObserver } from "../utils/mocks";
import { Container, Renderer } from "pixi.js";
import { initialiseTags } from "../utils/init";

jest.mock("pixi.js");

describe("PixiCanvas", () => {
  const MockedResizeObserver = getMockedResizeObserver();
  initialiseTags();
  jest.useFakeTimers();
  beforeEach(() => {
    MockedResizeObserver.mocks.length = 0;
    Array.from(document.body.children).forEach((child) =>
      document.body.removeChild(child)
    );
  });
  test("Create PIXI Renderer when the canvas is added to the DOM", () => {
    const canvas = document.createElement(PixiElements.Canvas) as PixiCanvas;

    expect(canvas.renderer).toBeUndefined();

    document.body.append(canvas);

    expect(canvas.renderer).toBeUndefined();

    jest.advanceTimersToNextTimer();

    expect(canvas.renderer).not.toBeUndefined();

    const renderer = canvas.renderer;

    expect(MockedResizeObserver.mocks.length).toEqual(1);

    expect(renderer.render).toBeCalledWith(canvas.stage);

    document.body.removeChild(canvas);

    expect(renderer.destroy).toBeCalled();
  });
  test("Resize the renderer when the DOM element resizes", () => {
    const canvas = document.createElement(PixiElements.Canvas) as PixiCanvas;

    document.body.append(canvas);

    jest.advanceTimersToNextTimer();

    (canvas.renderer as unknown)["width"] = 0;
    (canvas.renderer as unknown)["height"] = 100;

    MockedResizeObserver.mocks[0].callback([], MockedResizeObserver.mocks[0]);

    jest.advanceTimersToNextTimer();

    expect(canvas.renderer.resize).toBeCalledWith(0, 0);
  });
  test("Reload the renderer when the properties change", () => {
    const canvas = document.createElement(PixiElements.Canvas) as PixiCanvas;

    document.body.append(canvas);

    jest.advanceTimersToNextTimer();

    const initialRenderer = canvas.renderer;

    canvas.setAttribute(MonitoredAttributes.Antialias, "true");
    canvas.setAttribute(MonitoredAttributes.AutoDensity, "true");
    canvas.setAttribute(MonitoredAttributes.ClearBeforeRender, "false");
    canvas.setAttribute(
      MonitoredAttributes.PowerPreference,
      PowerPreference.HighPerformance
    );
    canvas.setAttribute(MonitoredAttributes.PremultipliedAlpha, "false");
    canvas.setAttribute(MonitoredAttributes.PreserveDrawingBuffer, "true");
    canvas.setAttribute(MonitoredAttributes.Resolution, "2");

    jest.advanceTimersToNextTimer();

    expect(canvas.renderer).not.toBe(initialRenderer);
    expect(Renderer).toBeCalledWith(
      expect.objectContaining({
        antialias: true,
        autoDensity: true,
        clearBeforeRender: false,
        powerPreference: PowerPreference.HighPerformance,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
        resolution: 2,
      })
    );
  });
  test("Should handle children", () => {
    const canvas = document.createElement(PixiElements.Canvas) as PixiCanvas;
    const child = new Container();

    document.body.append(canvas);

    jest.advanceTimersToNextTimer();

    canvas.dispatchEvent(new ChildAddedEvent(child));

    expect(canvas.stage.addChild).toBeCalledWith(child);

    (canvas.stage as unknown)["children"] = [child];

    canvas.dispatchEvent(new ChildRemovedEvent(child));

    expect(canvas.stage.removeChild).toBeCalledWith(child);
  });
});
