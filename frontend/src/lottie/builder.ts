/*
 * Tiny Lottie builder. The animations in animations.ts are Lottie JSON
 * (bodymovin format) generated in code and played by lottie-web.
 */
const FR = 60;

export type Point = [number, number];
type Value = number | number[];
interface Keyframed {
  kf: [number, Value][];
  /** Linear easing instead of the default ease-out */
  lin?: boolean;
}
type Animatable = Value | Keyframed;

export interface Shape {
  ty: string;
  [key: string]: unknown;
}

interface Transform {
  p?: Animatable;
  a?: Animatable;
  s?: Animatable;
  r?: Animatable;
  o?: Animatable;
}

const col = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
};

function prop(v: Animatable) {
  if (typeof v === 'number' || Array.isArray(v)) return { a: 0, k: v };
  const last = v.kf.length - 1;
  return {
    a: 1,
    k: v.kf.map(([t, val], i) => {
      const frame = { t, s: Array.isArray(val) ? val : [val] };
      if (i === last) return frame;
      return v.lin
        ? { ...frame, o: { x: [0], y: [0] }, i: { x: [1], y: [1] } }
        : { ...frame, o: { x: [0.33], y: [0] }, i: { x: [0.2], y: [1] } };
    }),
  };
}

const tr = ({ p = [0, 0], a = [0, 0], s = [100, 100], r = 0, o = 100 }: Transform = {}): Shape => ({
  ty: 'tr', p: prop(p), a: prop(a), s: prop(s), r: prop(r), o: prop(o), sk: prop(0), sa: prop(0), nm: 'Transform',
});

/** Group. Nested groups are written back to front; Lottie wants front to back. */
export const G = (items: Shape[], t: Transform = {}, nm = 'g'): Shape => ({
  ty: 'gr', nm, it: [...(items.every((i) => i.ty === 'gr') ? [...items].reverse() : items), tr(t)],
});

export const rect = (x: number, y: number, w: number, h: number, r = 0): Shape => ({
  ty: 'rc', d: 1, s: prop([w, h]), p: prop([x + w / 2, y + h / 2]), r: prop(r),
});

export const ell = (cx: number, cy: number, w: number, h = w): Shape => ({
  ty: 'el', d: 1, s: prop([w, h]), p: prop([cx, cy]),
});

export function path(pts: number[][], closed = false, ins?: number[][], outs?: number[][]): Shape {
  // Always fresh arrays: lottie-web converts tangents in place
  const copy = (a: number[][]) => a.map((q) => [...q]);
  const zero = () => pts.map(() => [0, 0]);
  return {
    ty: 'sh', d: 1,
    ks: { a: 0, k: { i: ins ? copy(ins) : zero(), o: outs ? copy(outs) : zero(), v: copy(pts), c: closed } },
  };
}

export const fill = (c: string, o = 100): Shape => ({ ty: 'fl', c: prop(col(c)), o: prop(o), r: 1 });

export const stroke = (c: string, w: number, o = 100, dash?: [number, number, Animatable]): Shape => ({
  ty: 'st', c: prop(col(c)), o: prop(o), w: prop(w), lc: 2, lj: 2, ml: 4,
  ...(dash && {
    d: [
      { n: 'd', nm: 'dash', v: prop(dash[0]) },
      { n: 'g', nm: 'gap', v: prop(dash[1]) },
      { n: 'o', nm: 'offset', v: prop(dash[2]) },
    ],
  }),
});

export const trim = (s: Animatable, e: Animatable): Shape => ({ ty: 'tm', s: prop(s), e: prop(e), o: prop(0), m: 1 });

/** One-layer animation. Groups are listed back to front. */
export function anim(w: number, h: number, op: number, groups: Shape[]) {
  return {
    v: '5.7.4', fr: FR, ip: 0, op, w, h, nm: 'a', ddd: 0, assets: [],
    layers: [{
      ddd: 0, ind: 1, ty: 4, nm: 'L', sr: 1, ao: 0, ip: 0, op, st: 0, bm: 0,
      ks: { o: prop(100), r: prop(0), p: prop([0, 0, 0]), a: prop([0, 0, 0]), s: prop([100, 100, 100]) },
      shapes: [...groups].reverse(),
    }],
  };
}

export type AnimationData = ReturnType<typeof anim>;
