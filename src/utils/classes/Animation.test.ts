import { Animation } from "./Animation";
import {
  AnimationDirection,
  AnimationLoop,
  AnimationStates,
} from "../../types";

jest.useFakeTimers();

describe("Animation", () => {
  test("Create a simple animation", () => {
    const animation = new Animation("test");

    expect(animation.frame).toEqual(0);
    expect(animation.name).toEqual("test");
    expect(animation.state).toEqual(AnimationStates.Stopped);

    animation.play();

    expect(animation.frame).toEqual(1);
    expect(animation.state).toEqual(AnimationStates.Playing);

    jest.advanceTimersToNextTimer();

    expect(animation.frame).toEqual(2);
    expect(animation.state).toEqual(AnimationStates.Playing);

    animation.pause();

    jest.advanceTimersToNextTimer();

    expect(animation.frame).toEqual(2);
    expect(animation.state).toEqual(AnimationStates.Paused);

    animation.stop();

    expect(animation.frame).toEqual(0);
    expect(animation.state).toEqual(AnimationStates.Stopped);

    animation.direction = AnimationDirection.Backward;

    animation.reset();

    expect(animation.direction).toEqual(AnimationDirection.Forward);
  });
  test("A framed animation will reset is played again", () => {
    const animation = new Animation("test");

    animation.totalFrames = 10;

    expect(animation.frame).toEqual(0);
    expect(animation.totalFrames).toEqual(10);
    expect(animation.state).toEqual(AnimationStates.Stopped);

    animation.frame = 5;
    animation.play();

    expect(animation.frame).toEqual(6);
    expect(animation.state).toEqual(AnimationStates.Playing);

    animation.play();

    expect(animation.frame).toEqual(1);
    expect(animation.state).toEqual(AnimationStates.Playing);
  });
  test("Negative total frames will be ignored", () => {
    const animation = new Animation("test");

    animation.totalFrames = -5;

    expect(animation.totalFrames).toEqual(undefined);
  });
  test("Negative frames will be ignored", () => {
    const animation = new Animation("test");

    animation.frame = -5;

    expect(animation.frame).toEqual(0);
  });
  test("Animations can invert their directions", () => {
    const animation = new Animation("test");

    expect(animation.direction).toEqual(AnimationDirection.Forward);

    animation.invert();

    expect(animation.direction).toEqual(AnimationDirection.Backward);

    animation.invert();

    expect(animation.direction).toEqual(AnimationDirection.Forward);
  });
  test("A framed animation stops when it reach the end", () => {
    const animation = new Animation("test");

    animation.totalFrames = 10;

    expect(animation.frame).toEqual(0);
    expect(animation.totalFrames).toEqual(10);
    expect(animation.state).toEqual(AnimationStates.Stopped);

    animation.frame = 8;
    animation.play();

    expect(animation.frame).toEqual(9);
    expect(animation.state).toEqual(AnimationStates.Playing);

    jest.advanceTimersToNextTimer();

    expect(animation.frame).toEqual(0);
    expect(animation.state).toEqual(AnimationStates.Stopped);
  });
  test("A framed animation loops when it reach the end of an iteration", () => {
    const animation = new Animation("test");

    animation.totalFrames = 10;

    expect(animation.frame).toEqual(0);
    expect(animation.totalFrames).toEqual(10);
    expect(animation.state).toEqual(AnimationStates.Stopped);

    animation.frame = 8;
    animation.loop();

    expect(animation.frame).toEqual(9);
    expect(animation.state).toEqual(AnimationStates.Playing);

    jest.advanceTimersToNextTimer();

    expect(animation.frame).toEqual(0);
    expect(animation.state).toEqual(AnimationStates.Playing);
  });
  test("A framed inverted animation loops when it reach the start", () => {
    const animation = new Animation("test");

    animation.totalFrames = 10;
    animation.direction = AnimationDirection.Backward;

    expect(animation.direction).toEqual(AnimationDirection.Backward);
    expect(animation.state).toEqual(AnimationStates.Stopped);

    animation.loop();

    expect(animation.frame).toEqual(9);
    expect(animation.state).toEqual(AnimationStates.Playing);

    jest.advanceTimersToNextTimer();

    expect(animation.frame).toEqual(8);
    expect(animation.state).toEqual(AnimationStates.Playing);
  });
  test("A framed animation inverts direction when it reach the end of an alternate loop", () => {
    const animation = new Animation("test");

    animation.totalFrames = 10;

    expect(animation.frame).toEqual(0);
    expect(animation.totalFrames).toEqual(10);
    expect(animation.state).toEqual(AnimationStates.Stopped);
    expect(animation.direction).toEqual(AnimationDirection.Forward);

    animation.frame = 8;
    animation.loop(AnimationLoop.Alternate);

    expect(animation.frame).toEqual(9);
    expect(animation.state).toEqual(AnimationStates.Playing);

    jest.advanceTimersToNextTimer();

    expect(animation.frame).toEqual(8);
    expect(animation.state).toEqual(AnimationStates.Playing);
    expect(animation.direction).toEqual(AnimationDirection.Backward);
  });
  test("A framed animation can change the speed", () => {
    const animation = new Animation("test");

    animation.totalFrames = 10;
    animation.speed = 2;

    expect(animation.frame).toEqual(0);
    expect(animation.speed).toEqual(2);
    expect(animation.totalFrames).toEqual(10);
    expect(animation.state).toEqual(AnimationStates.Stopped);

    animation.play();

    expect(animation.frame).toEqual(2);
    expect(animation.state).toEqual(AnimationStates.Playing);

    jest.advanceTimersToNextTimer();

    expect(animation.frame).toEqual(4);
    expect(animation.state).toEqual(AnimationStates.Playing);
  });
  test("An animation changes direction with negative speed", () => {
    const animation = new Animation("test");

    expect(animation.speed).toEqual(1);
    expect(animation.direction).toEqual(AnimationDirection.Forward);

    animation.speed = -2;

    expect(animation.speed).toEqual(2);
    expect(animation.direction).toEqual(AnimationDirection.Backward);
  });
  test("Consumer can subscribe to a frame update", (done) => {
    const animation = new Animation("test");

    const clear = animation.subscribe((event) => {
      expect(event).toEqual({
        name: "test",
        frame: 1,
        direction: AnimationDirection.Forward,
        speed: 1,
        iteration: 0,
        state: AnimationStates.Playing,
      });
    });

    animation.play();

    jest.advanceTimersToNextTimer();

    clear(); // The first subscription won't be executed and will not fail
    animation.subscribe((event) => {
      expect(event).toEqual({
        name: "test",
        frame: 2,
        direction: AnimationDirection.Forward,
        speed: 1,
        iteration: 0,
        state: AnimationStates.Playing,
      });
      done();
    });

    jest.advanceTimersToNextTimer();
  });
});
