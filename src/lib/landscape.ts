// Turns the GitHub banner (src/assets/tegucigalpa.svg) into the geometry used by
// Landscape.astro. Runs at build time only; nothing here reaches the browser.
import banner from '../assets/tegucigalpa.svg?raw';

export type RangeName = 'far' | 'mid' | 'near';

export interface Contour {
  d: string;
  opacity: string;
}

export interface Range {
  name: RangeName;
  /** Closed silhouette, painted in the page colour so it hides the range behind it. */
  mask: string;
  contours: Contour[];
}

type Point = [x: number, y: number];

interface RawContour {
  points: Point[];
  opacity: string;
}

/** The part of the banner's coordinate space the landscape is drawn in. */
export const view = { x: -40, y: 88, width: 1280, height: 462 };

const floor = view.y + view.height + 6;

// How far a nearer range can slide (drift + parallax) before it would uncover
// a contour that was dropped for being hidden.
const slack = 30;

function parse(name: RangeName): RawContour[] {
  const start = banner.indexOf(`<g class="${name}"`);
  const next = banner.indexOf('<g class="', start + 1);
  const group = banner.slice(start, next === -1 ? undefined : next);

  return [...group.matchAll(/<path stroke-opacity="([\d.]+)"[^>]*d="(M-40 [^V]*)V620/g)].map(
    ([, opacity, d]) => ({
      opacity: opacity.replace(/^0|0$/g, ''),
      // Points alternate: on-curve, control, on-curve, control, ...
      points: [...d.matchAll(/(-?\d+) (-?\d+)/g)].map((m): Point => [Number(m[1]), Number(m[2])]),
    }),
  );
}

/** Relative quadratic segments, split wherever the contour is hidden. */
function encode(points: Point[], visible: (i: number) => boolean = () => true): string {
  let d = '';
  let drawing = false;
  for (let i = 0; i + 2 < points.length; i += 2) {
    if (![i, i + 1, i + 2].some(visible)) {
      drawing = false;
      continue;
    }
    const [[x0, y0], [x1, y1], [x2, y2]] = [points[i], points[i + 1], points[i + 2]];
    if (!drawing) d += `M${x0} ${y0}q`;
    else d += ' ';
    d += `${x1 - x0} ${y1 - y0} ${x2 - x0} ${y2 - y0}`.replace(/ -/g, '-');
    drawing = true;
  }
  return d;
}

const raw = { far: parse('far'), mid: parse('mid'), near: parse('near') };

/**
 * @param names ranges to draw, back to front
 * @param step  keep every nth contour (1 = all of them)
 */
export function ranges(names: RangeName[], step = 1): Range[] {
  return names.map((name, depth) => {
    const inFront = names.slice(depth + 1).map((n) => raw[n][0].points);
    const lines = raw[name].filter((_, i) => i % step === 0);

    return {
      name,
      mask: `${encode(lines[0].points)}V${floor}H${view.x}z`,
      contours: lines
        .map(({ points, opacity }) => ({
          opacity,
          d: encode(points, (i) => points[i][1] < Math.min(floor, ...inFront.map((r) => r[i][1] + slack))),
        }))
        .filter(({ d }) => d !== ''),
    };
  });
}

/** The box a slope is drawn in: full width, and as tall as the ridge is high. */
export const slopeView = { width: 1280, height: 180 };

/**
 * Contours of the far range, mirrored so they fall from left to right. The page
 * hangs its content on these below the hero.
 *
 * @param lines source contour and how far to push it down, in banner units
 */
export function slope(lines: { contour: number; shift?: number }[]): string[] {
  const top = Math.min(...raw.far[lines[0].contour].points.map(([, y]) => y));
  return lines.map(({ contour, shift = 0 }) =>
    encode(raw.far[contour].points.map(([x, y]): Point => [1240 - x, y - top + shift]).reverse()),
  );
}

/** Lattice mast standing on (0, 0): two legs, cross-bracing and an antenna. */
export function mast(height: number, antenna: number, half: number): string {
  const at = (t: number) => half * (1 - t);
  let d = `M${-half} 0L0 ${-height} ${half} 0M0 ${-height}V${-antenna}`;
  const bays = Math.round(height / 5);
  for (let i = 0; i < bays; i++) {
    const [a, b] = [i / (bays + 0.6), (i + 1) / (bays + 0.6)];
    const side = i % 2 ? 1 : -1;
    d += `M${(side * at(a)).toFixed(1)} ${(-height * a).toFixed(1)}L${(-side * at(b)).toFixed(1)} ${(-height * b).toFixed(1)}H${(side * at(b)).toFixed(1)}`;
  }
  return d;
}
