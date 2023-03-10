import { PixiElements } from "../types";
import { ComponentMap } from "../types/map";

export const initialiseTags = () => {
  const style = document.createElement("style");
  style.innerHTML = `${Object.values(PixiElements).join(",\n")} {
    display:block;
  }
  pixi-canvas {
    position: relative;
    overflow: hidden;
  }

  pixi-canvas > canvas {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
  }
  `;

  document.head.append(style);

  Object.keys(PixiElements).forEach((key) => {
    const tagName = PixiElements[key];
    const classReference = ComponentMap[tagName];
    if (!customElements.get(tagName)) {
      customElements.define(tagName, classReference);
    }
  });
};
