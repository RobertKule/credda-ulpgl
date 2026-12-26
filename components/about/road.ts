/**
 * Géométrie du chemin de la page « L'Institution ».
 *
 * Le tracé ne contient que des droites verticales, des droites horizontales et
 * des quarts de cercle. Chaque morceau peut ainsi se dessiner avec `transform`
 * ou `clip-path` seulement, sans redessiner une image haute comme la page.
 */
export interface Pt {
  x: number;
  y: number;
}

export type Leg = { from: number; len: number; dark: boolean } & (
  | { kind: "v"; x: number; y: number }
  | { kind: "h"; x: number; y: number; dir: 1 | -1 }
  | { kind: "c"; cx: number; cy: number; r: number; a0: number; sweep: 1 | -1 }
);

/** Un angle du tracé (ou une extrémité) et la longueur parcourue à cet endroit. */
type Corner = Pt & { s: number };

export interface Road {
  legs: Leg[];
  length: number;
  corners: Corner[];
  /** Correspondance entre la hauteur du « crayon » dans la page et la longueur dessinée. */
  knots: [number, number][];
}

const RADIUS = 56;

/** À chaque repère, la route traverse la page jusqu'à lui, puis redescend. */
export function buildRoad(marks: Pt[], darkBands: [number, number][], crossing: number): Road {
  const pts: Pt[] = [];
  const add = (p: Pt) => {
    const last = pts[pts.length - 1];
    if (!last || Math.abs(last.x - p.x) > 1 || Math.abs(last.y - p.y) > 1) pts.push(p);
  };
  marks.forEach((m, i) => {
    if (i) add({ x: pts[pts.length - 1].x, y: m.y });
    add(m);
  });

  const isDark = (y: number) => darkBands.some(([a, b]) => y > a && y < b);
  const legs: Leg[] = [];
  const corners: Corner[] = [];
  let s = 0;
  const push = (leg: Leg) => {
    legs.push(leg);
    s += leg.len;
  };

  const dist = (i: number) => Math.abs(pts[i].x - pts[i + 1].x) + Math.abs(pts[i].y - pts[i + 1].y);
  let startCut = 0;
  corners.push({ ...pts[0], s: 0 });

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const next = pts[i + 2];
    const len = dist(i);
    const vertical = Math.abs(b.y - a.y) > 1;
    const r = next ? Math.min(RADIUS, len / 2, dist(i + 1) / 2) : 0;

    if (vertical) {
      // Une descente change de couleur en entrant dans une section sombre.
      const y0 = a.y + startCut;
      const y1 = b.y - r;
      const cuts = [y0, ...darkBands.flat().filter((y) => y > y0 && y < y1).sort((m, n) => m - n), y1];
      for (let k = 0; k < cuts.length - 1; k++) {
        const l = cuts[k + 1] - cuts[k];
        if (l > 0) push({ kind: "v", x: a.x, y: cuts[k], from: s, len: l, dark: isDark((cuts[k] + cuts[k + 1]) / 2) });
      }
    } else {
      const dir = b.x > a.x ? 1 : -1;
      const l = len - startCut - r;
      if (l > 0) push({ kind: "h", x: a.x + dir * startCut, y: a.y, dir, from: s, len: l, dark: isDark(a.y) });
    }

    if (r > 0 && next) {
      const arc = (Math.PI / 2) * r;
      corners.push({ ...b, s: s + arc / 2 });
      if (vertical) {
        const dir = next.x > b.x ? 1 : -1;
        push({ kind: "c", cx: b.x + dir * r, cy: b.y - r, r, a0: dir > 0 ? Math.PI : 0, sweep: dir > 0 ? -1 : 1, from: s, len: arc, dark: isDark(b.y) });
      } else {
        const dir = b.x > a.x ? 1 : -1;
        push({ kind: "c", cx: b.x - dir * r, cy: b.y + r, r, a0: -Math.PI / 2, sweep: dir, from: s, len: arc, dark: isDark(b.y) });
      }
    }
    startCut = r;
  }
  corners.push({ ...pts[pts.length - 1], s });

  // Une traversée n'avance pas en hauteur : on lui réserve un peu de défilement avant et après.
  const knots: [number, number][] = [];
  const knot = (y: number, v: number) => {
    const last = knots[knots.length - 1];
    if (!last || y > last[0]) knots.push([y, last ? Math.max(last[1], v) : v]);
  };
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i];
    const b = corners[i + 1];
    if (!b || Math.abs(b.y - a.y) > 1) {
      if (i === 0 || !b) knot(a.y, a.s);
      continue;
    }
    const up = i > 0 ? a.y - corners[i - 1].y : 0;
    const down = corners[i + 2] ? corners[i + 2].y - b.y : 0;
    const want = Math.min(crossing, (b.s - a.s) * 0.3);
    const before = Math.min(want, up * 0.45);
    const after = Math.max(1, Math.min(want, corners[i + 2] ? down * 0.45 : want));
    knot(a.y - before, a.s - before);
    knot(b.y + after, corners[i + 2] ? b.s + after : b.s);
    if (!corners[i + 2]) break;
  }
  return { legs, length: s, corners, knots };
}

/** Longueur dessinée quand le crayon est à la hauteur `y`. */
export function lengthAt(road: Road, y: number): number {
  const k = road.knots;
  if (!k.length || y <= k[0][0]) return 0;
  for (let i = 1; i < k.length; i++) {
    if (y <= k[i][0]) {
      const [y0, s0] = k[i - 1];
      const [y1, s1] = k[i];
      return s0 + ((y - y0) / (y1 - y0)) * (s1 - s0);
    }
  }
  return road.length;
}

/** Position du crayon pour une longueur dessinée. */
export function pointAt(road: Road, s: number): Pt {
  const leg = road.legs.find((l) => s <= l.from + l.len) ?? road.legs[road.legs.length - 1];
  const d = Math.min(leg.len, Math.max(0, s - leg.from));
  if (leg.kind === "v") return { x: leg.x, y: leg.y + d };
  if (leg.kind === "h") return { x: leg.x + leg.dir * d, y: leg.y };
  const a = leg.a0 + leg.sweep * (d / leg.r);
  return { x: leg.cx + leg.r * Math.cos(a), y: leg.cy + leg.r * Math.sin(a) };
}

/** Longueur à laquelle la route passe au plus près d'un point. */
export function nearest(road: Road, p: Pt): number {
  let best = Infinity;
  let at = 0;
  for (let i = 0; i < road.corners.length - 1; i++) {
    const a = road.corners[i];
    const b = road.corners[i + 1];
    const x = Math.min(Math.max(p.x, Math.min(a.x, b.x)), Math.max(a.x, b.x));
    const y = Math.min(Math.max(p.y, a.y), b.y);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < best) {
      best = d;
      const len = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
      at = a.s + ((Math.abs(x - a.x) + Math.abs(y - a.y)) / (len || 1)) * (b.s - a.s);
    }
  }
  return at;
}
