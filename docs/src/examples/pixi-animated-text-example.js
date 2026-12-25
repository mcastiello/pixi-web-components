import '@mcastiello/pixi-web-components';

/** Animates a sequence of text textures containing ASCII art. */
export default function PixiAnimatedTextExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-animated-sprite align-x="0.5" align-y="0.5" playing fps="10">
        <pixi-text>--------</pixi-text>
        <pixi-text>&gt;------&lt;</pixi-text>
        <pixi-text>-&gt;----&lt;-</pixi-text>
        <pixi-text>--&gt;--&lt;--</pixi-text>
        <pixi-text>---&gt;&lt;---</pixi-text>
        <pixi-text>---&lt;&gt;---</pixi-text>
        <pixi-text>--&lt;--&gt;--</pixi-text>
        <pixi-text>-&lt;----&gt;-</pixi-text>
        <pixi-text>&lt;------&gt;</pixi-text>
      </pixi-animated-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const style = {
    fontFamily: 'Courier New',
    fontSize: 44,
    fill: 'white',
    stroke: 'red',
    strokeThickness: 3,
  };
  for (const text of canvas.querySelectorAll('pixi-text')) {
    text.props = { style };
  }
  canvas.props = { height };
  return canvas;
}
