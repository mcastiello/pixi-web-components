import { Container } from 'pixi.js';
import { ParentContext } from '../../src/contexts/parent-context.js';
import '../../src/index.js';

test('cleans up only the native attachments it owns', () => {
  const parent = new Container();
  const context = new ParentContext(
    document.createElement('pixi-canvas'),
    parent,
  );
  const existing = new Container();
  const attached = new Container();
  parent.addChild(existing);

  const releaseExisting = context.sceneElement(existing);
  const added = jest.fn();
  const removed = jest.fn();
  const releaseAttached = context.sceneElement(attached, false, added, removed);
  expect(added).toHaveBeenCalledWith(parent);

  releaseExisting();
  releaseAttached();
  releaseAttached();
  expect(parent.children).toEqual([existing]);
  expect(removed).toHaveBeenCalledTimes(1);
});
