export enum PageSection {
  Home = 'Index',
  Components = 'Components',
  Graphics = 'Graphics',
  Filters = 'Filters',
  Effects = 'Effects',
  Contexts = 'Contexts',
  Types = 'Types',
  Helpers = 'Hooks',
}

const pagesBySection = {
  [PageSection.Components]: [
    'PixiCanvas',
    'PixiContainer',
    'PixiSprite',
    'PixiTilingSprite',
    'PixiAnimatedSprite',
    'PixiText',
    'PixiGraphics',
    'PixiMask',
    'PixiTexture',
    'PixiRenderTexture',
    'PixiHtmlContainer',
    'PixiParticles',
    'PixiTween',
    'PixiSpine',
  ],
  [PageSection.Graphics]: [
    'ShapeTexture',
    'FillStyle',
    'LineStyle',
    'Holes',
    'Rectangle',
    'Circle',
    'Arc',
    'ArcCurve',
    'Path',
    'BezierCurve',
    'QuadraticCurve',
    'Ellipse',
    'Star',
    'Polygon',
    'Point',
  ],
  [PageSection.Filters]: [
    'AlphaFilter',
    'BlurFilter',
    'ColorMatrixFilter',
    'FXAAFilter',
    'NoiseFilter',
  ],
  [PageSection.Effects]: [
    'BlackAndWhiteEffect',
    'BrightnessEffect',
    'BrowniEffect',
    'ColorToneEffect',
    'ContrastEffect',
    'DesaturateEffect',
    'GreyScaleEffect',
    'HueEffect',
    'KodachromeEffect',
    'LsdEffect',
    'NegativeEffect',
    'NightEffect',
    'PolaroidEffect',
    'PredatorEffect',
    'SaturateEffect',
    'SepiaEffect',
    'TechnicolorEffect',
    'ToBGREffect',
    'VintageEffect',
  ],
  [PageSection.Contexts]: [
    'AnimationContext',
    'ParentContext',
    'PointerContext',
    'RenderingContext',
    'SpeedContext',
    'TextureContext',
    'ImpactContext',
    'TweenContext',
  ],
  [PageSection.Types]: [
    'BlendModes',
    'CursorType',
    'FontStyle',
    'FontVariant',
    'FontWeight',
    'LineCap',
    'LineJoin',
    'LoadResourceType',
    'Overflow',
    'Area',
    'TextAlign',
    'TextBaseline',
    'TextGradient',
    'TextStyle',
    'TextWhiteLine',
    'Key',
    'SpecialKeys',
    'TweenDirection',
    'Easing',
    'TweenState',
  ],
  [PageSection.Helpers]: [
    'UseKeyboard',
    'UseAnimatedEffect',
    'UseAnimatedProgress',
    'UseTweenAnimation',
  ],
};

const pageParents = new Map<string, string>();
for (const [section, pages] of Object.entries(pagesBySection)) {
  pageParents.set(section, PageSection.Home);
  for (const page of pages) {
    pageParents.set(page, section);
  }
}

export const pageNames = [PageSection.Home, ...pageParents.keys()];

const labels: Readonly<Record<string, string | undefined>> = {
  [PageSection.Helpers]: 'Helpers',
  UseAnimatedEffect: 'animatedEffect',
  UseAnimatedProgress: 'animatedProgress',
  UseKeyboard: 'watchKeyboard',
  UseTweenAnimation: 'createTweenAnimation',
};

/** Returns the path from the documentation home to the requested page. */
export function getBreadcrumbs(page: string): string[] {
  const parent = pageParents.get(page);
  return parent ? [...getBreadcrumbs(parent), page] : [page];
}

/** Lists the direct children of a page in the sidebar's display order. */
export function getChildPages(page: string): string[] {
  return pageNames
    .filter((candidate) => {
      return pageParents.get(candidate) === page;
    })
    .sort();
}

/**
 * Returns the public route from Pixi Reactive so existing documentation links
 * still work.
 */
export function getComponentUrl(page: string): string {
  return '/' + getBreadcrumbs(page).join('/').toLowerCase() + '/';
}

/** Resolves the kebab-case HTML filename independently of the public URL. */
export function getPageFilename(page: string): string {
  const slug = page
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
  return slug + '.html';
}

/** Returns the visible label for a page, including renamed helpers. */
export function getPageLabel(page: string): string {
  return labels[page] ?? page;
}
