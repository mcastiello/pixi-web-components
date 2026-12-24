import { gsap } from 'gsap';
import { TweenContext } from '../src/contexts/tween-context';
import { Easing, TweenDirection, TweenEvent } from '../src/types';

test('plays backwards to completion and stops after the first completion event', () => {
  const events: TweenEvent[] = [];
  const tween = new TweenContext<number>(
    10,
    30,
    1000,
    Easing.Linear,
    undefined,
    (event) => {
      events.push(event);
    },
  );
  tween.controls.setTime(750);
  tween.controls.play();
  tween.controls.reverse();
  tween.advance(250);
  expect(tween.state).toBe(20);
  tween.advance(600);
  tween.advance(20);
  expect(tween.state).toBe(10);
  expect(events).toEqual([
    TweenEvent.AnimationStart,
    TweenEvent.AnimationInvert,
    TweenEvent.AnimationComplete,
  ]);
});

test('wraps a backward loop and reflects an alternating tween after a long frame', () => {
  const tween = new TweenContext<number>(10, 30, 1000);
  tween.controls.setTime(500);
  tween.controls.loop(TweenDirection.Backward);
  tween.advance(750);
  expect(tween.state).toBe(25);

  tween.controls.setTime(500);
  tween.controls.alternate(TweenDirection.Backward);
  tween.advance(2750);
  expect(tween.state).toBe(15);
  tween.advance(100);
  expect(tween.state).toBeCloseTo(17);
});

test('applies configured easing to each numeric endpoint and publishes it to subscribers', () => {
  const tween = new TweenContext(
    { x: 0, y: 30 },
    { x: 100, y: 50 },
    1000,
    Easing.BackIn,
    '2.5',
  );
  const onChange = jest.fn();
  const unsubscribe = tween.subscribe(onChange);
  tween.controls.setTime(350);
  const position = gsap.parseEase('back.in(2.5)')(0.35);
  expect(tween.state.x).toBeCloseTo(position * 100);
  expect(tween.state.y).toBeCloseTo(30 + position * 20);
  expect(onChange).toHaveBeenLastCalledWith(tween.state);
  unsubscribe();
  tween.controls.stop(true);
  expect(onChange).toHaveBeenCalledTimes(2);
});
