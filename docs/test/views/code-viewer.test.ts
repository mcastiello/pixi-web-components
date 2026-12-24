import { highlightCode } from '../../src/views/code-viewer';

test('preserves source as text and decorates comments, strings, numbers, and keywords', () => {
  const target = document.createElement('code');
  highlightCode(target, 'const tag = "<img />";\nlet count = 42; /* count */');

  expect(target.querySelectorAll('.code-line')).toHaveLength(2);
  expect(target.querySelector('.token-string')?.textContent).toBe('"<img />"');
  expect(target.querySelector('.token-number')?.textContent).toBe('42');
  expect(target.querySelector('.token-comment')?.textContent).toBe(
    '/* count */',
  );
  expect(target.querySelector('.token-keyword')?.textContent).toBe('const');
  expect(
    target.querySelector('.line-number')?.getAttribute('aria-hidden'),
  ).toBe('true');
  expect(target.querySelector('img')).toBeNull();
});
