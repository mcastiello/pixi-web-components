import { Color, type BLEND_MODES, type PointData } from 'pixi.js';
import type {
  ParticleEase,
  ParticleEmitterConfig,
  ParticleRange,
  ParticleValues,
} from './props/pixi-particles-props.js';

export const radians = Math.PI / 180;

/**
 * Samples between two bounds and leaves the random sequence untouched when they
 * match.
 */
export function randomBetween(min: number, max: number) {
  return min === max ? min : min + Math.random() * (max - min);
}

/** Samples a configured lifetime or angle range, defaulting to zero when omitted. */
export function randomRange(range: ParticleRange | undefined) {
  return range ? randomBetween(range.min, range.max) : 0;
}

/**
 * Normalizes single-argument, legacy four-argument, and piecewise quadratic
 * easing to one progress function.
 */
export function easing(ease?: ParticleEase): (progress: number) => number {
  if (typeof ease === 'function') {
    if (ease.length === 4) {
      return /** Evaluates the legacy easing on a normalized unit interval. */ (
        progress,
      ) => {
        return ease(progress, 0, 1, 1);
      };
    }
    return ease as (progress: number) => number;
  }
  if (!ease?.length) {
    return /** Leaves progress unchanged when no curve is configured. */ (
      progress,
    ) => {
      return progress;
    };
  }
  return /** Evaluates the quadratic segment containing the current progress. */ (
    progress,
  ) => {
    const position = Math.min(ease.length, Math.max(0, progress * ease.length));
    const index = Math.min(Math.floor(position), ease.length - 1);
    const fraction = position - index;
    const { cp, s, e } = ease[index];
    return (
      s * (1 - fraction) ** 2 +
      2 * cp * fraction * (1 - fraction) +
      e * fraction ** 2
    );
  };
}

type Curve = {
  start: number;
  varies: boolean;
  at: (progress: number) => number;
};

/**
 * Compiles legacy endpoints or timed keyframes and identifies constant values
 * before the simulation starts.
 */
function curve<T>(
  values: ParticleValues<T> | undefined,
  fallback: number,
  decode: (value: T) => number,
  blend: (start: number, end: number, progress: number) => number,
): Curve {
  const keys = !values
    ? []
    : 'list' in values
      ? values.list
      : [
          { time: 0, value: values.start },
          { time: 1, value: values.end },
        ];
  const points = keys.map(
    /** Decodes each keyframe once before the curve is sampled. */ ({
      time,
      value,
    }) => {
      return { time, value: decode(value) };
    },
  );
  const start = points[0]?.value ?? fallback;
  const varies = points.some(
    /** Detects keyframes that differ from the initial value. */ (point) => {
      return point.value !== start;
    },
  );
  if (!varies) {
    return {
      start,
      varies,
      /** Returns the same value at every point in a constant curve. */
      at: () => {
        return start;
      },
    };
  }

  const settings = values && 'list' in values ? values : undefined;
  const ease = easing(settings?.ease);
  return {
    start,
    varies,
    /**
     * Samples the keyframe segment at eased progress, holding the previous
     * value for stepped curves.
     */
    at(progress) {
      const position = ease(progress);
      let index = 0;
      while (index < points.length - 1 && position > points[index + 1].time) {
        index++;
      }
      const from = points[index];
      const to = points[index + 1];
      if (!to || settings?.isStepped) {
        return from.value;
      }
      const ratio =
        to.time === from.time
          ? 1
          : (position - from.time) / (to.time - from.time);
      return blend(from.value, to.value, ratio);
    },
  };
}

/** Interpolates two values at a progress ratio. */
function lerp(from: number, to: number, ratio: number) {
  return from + (to - from) * ratio;
}

/** Compiles a scalar curve for particle alpha, scale, or speed. */
export function numericCurve(
  values: ParticleValues<number> | undefined,
  defaultValue: number,
) {
  return curve(
    values,
    defaultValue,
    /** Uses scalar keyframes directly. */ (value) => {
      return value;
    },
    lerp,
  );
}

/**
 * Compiles legacy or CSS color values and interpolates each RGB channel
 * independently.
 */
export function colorCurve(values: ParticleValues<string> | undefined) {
  return curve(
    values,
    0xffffff,
    /** Accepts legacy bare hex strings as well as CSS colors. */ (value) => {
      const input = /^[\da-f]{3,8}$/i.test(value) ? `#${value}` : value;
      return new Color(input).toNumber();
    },
    /** Blends RGB channels before packing them back into a tint. */ (
      from,
      to,
      ratio,
    ) => {
      const red = lerp((from >> 16) & 255, (to >> 16) & 255, ratio);
      const green = lerp((from >> 8) & 255, (to >> 8) & 255, ratio);
      const blue = lerp(from & 255, to & 255, ratio);
      return (red << 16) | (green << 8) | (blue | 0);
    },
  );
}

const blendModes = new Set<string>([
  'inherit',
  'normal',
  'add',
  'multiply',
  'screen',
  'darken',
  'lighten',
  'erase',
  'color-dodge',
  'color-burn',
  'linear-burn',
  'linear-dodge',
  'linear-light',
  'hard-light',
  'soft-light',
  'pin-light',
  'difference',
  'exclusion',
  'overlay',
  'saturation',
  'color',
  'luminosity',
  'normal-npm',
  'add-npm',
  'screen-npm',
  'none',
  'subtract',
  'divide',
  'vivid-light',
  'hard-mix',
  'negation',
  'min',
  'max',
]);

/** Converts legacy blend labels to the names accepted by PixiJS 8. */
export function blendMode(name = 'normal'): BLEND_MODES {
  const mode = name.toLowerCase().replace(/[ _]+/g, '-');
  return blendModes.has(mode) ? (mode as BLEND_MODES) : 'normal';
}

type SpawnPoint = PointData & { direction: number };
type SpawnSampler = (index: number) => SpawnPoint;

enum SpawnType {
  Rectangle = 'rect',
  Circle = 'circle',
  Ring = 'ring',
  Burst = 'burst',
  PolygonalChain = 'polygonalChain',
}

/** Builds a sampler for positions and directions in the configured emitter shape. */
export function spawnShape(config: ParticleEmitterConfig): SpawnSampler {
  const startAngle = () => {
    return randomRange(config.startRotation) * radians;
  };

  switch (config.spawnType) {
    case SpawnType.Rectangle: {
      const rectangle = config.spawnRect;
      if (!rectangle) {
        break;
      }
      return () => {
        return {
          direction: startAngle(),
          x: rectangle.x + randomBetween(0, rectangle.w),
          y: rectangle.y + randomBetween(0, rectangle.h),
        };
      };
    }
    case SpawnType.Circle:
    case SpawnType.Ring:
      if (!config.spawnCircle) {
        break;
      }
      return sampleCircle(
        config.spawnCircle,
        config.spawnType === SpawnType.Ring,
        startAngle,
      );
    case SpawnType.Burst:
      return (index) => {
        return {
          x: 0,
          y: 0,
          direction: burstAngle(config, index) * radians,
        };
      };
    case SpawnType.PolygonalChain: {
      const polygonSampler = samplePolygon(config.spawnPolygon, startAngle);
      if (polygonSampler) {
        return polygonSampler;
      }
      break;
    }
  }

  return () => {
    return { direction: startAngle(), x: 0, y: 0 };
  };
}

/** Spaces burst headings evenly when the emitter specifies an angle per particle. */
function burstAngle(config: ParticleEmitterConfig, index: number) {
  const spacing = config.particleSpacing;
  return spacing
    ? (config.angleStart ?? 0) + spacing * index
    : randomBetween(0, 360);
}

/** Samples radius and position, adding the radial heading for ring emitters. */
function sampleCircle(
  circle: NonNullable<ParticleEmitterConfig['spawnCircle']>,
  isRing: boolean,
  startAngle: () => number,
): SpawnSampler {
  const minimumRadius = isRing ? (circle.minR ?? 0) : 0;
  return () => {
    const rotation = startAngle();
    const radius = randomBetween(minimumRadius, circle.r);
    const angle = randomBetween(0, Math.PI * 2);
    return {
      direction: rotation + (isRing ? angle : 0),
      x: circle.x + Math.cos(angle) * radius,
      y: circle.y + Math.sin(angle) * radius,
    };
  };
}

type Segment = {
  start: PointData;
  end: PointData;
  length: number;
  offset: number;
};

/**
 * Indexes path segments by distance, excluding gaps between chains and repeated
 * points.
 */
function polygonSegments(
  polygon: NonNullable<ParticleEmitterConfig['spawnPolygon']>,
) {
  const chains =
    polygon.length && !Array.isArray(polygon[0])
      ? [polygon as PointData[]]
      : (polygon as PointData[][]);
  const segments: Segment[] = [];
  let totalLength = 0;
  for (const chain of chains) {
    for (let index = 1; index < chain.length; index++) {
      const start = chain[index - 1];
      const end = chain[index];
      const length = Math.hypot(end.x - start.x, end.y - start.y);
      if (length === 0) {
        continue;
      }
      segments.push({ start, end, length, offset: totalLength });
      totalLength += length;
    }
  }
  return { segments, totalLength };
}

/**
 * Samples a distance along the polygon chains so longer segments spawn more
 * particles.
 */
function samplePolygon(
  polygon: ParticleEmitterConfig['spawnPolygon'],
  startAngle: () => number,
): SpawnSampler | undefined {
  const { segments, totalLength } = polygonSegments(polygon ?? []);
  if (!segments.length) {
    return undefined;
  }

  return () => {
    const direction = startAngle();
    const distance = randomBetween(0, totalLength);
    const segment =
      segments.find(({ offset, length }) => {
        return distance <= offset + length;
      }) ?? segments[segments.length - 1];
    const fraction = (distance - segment.offset) / segment.length;
    return {
      direction,
      x: lerp(segment.start.x, segment.end.x, fraction),
      y: lerp(segment.start.y, segment.end.y, fraction),
    };
  };
}
