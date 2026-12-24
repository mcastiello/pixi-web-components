import { Container } from 'pixi.js';
import { ImpactContext } from '../../src/contexts/impact-context.js';
import '../../src/index.js';

test('reports matching overlaps and excludes native descendants', () => {
  const impacts = new ImpactContext(document.createElement('pixi-canvas'));
  const source = new Container();
  const child = new Container();
  const other = new Container();
  const area = { x: 0, y: 0, width: 10, height: 10 };
  source.addChild(child);
  impacts.updateItem({
    item: source,
    className: 'Player',
    area,
    filter: ['WALL'],
  });
  impacts.updateItem({ item: child, className: 'Wall', area, filter: [] });
  impacts.updateItem({
    item: other,
    className: 'Wall',
    area: { ...area, x: 5 },
    filter: [],
  });

  expect(impacts.impactDetection(source)).toEqual(['Wall']);
  impacts.removeItem(other);
  expect(impacts.impactDetection(source)).toEqual([]);
});
