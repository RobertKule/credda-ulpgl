/** Place d'un portrait dans le mur, en fraction de sa largeur et de sa hauteur. */
export interface Place {
  x: number;
  y: number;
  s: number;
}

/**
 * Range n portraits dans un mur de k × k cases, les premiers en double taille
 * tant qu'il reste de la place. Une case a toujours les proportions du mur : un
 * portrait grandit donc par simple agrandissement, sans se déformer.
 */
export function layoutWall(n: number): { places: Place[]; blanks: Place[] } {
  const k = Math.max(1, Math.ceil(Math.sqrt(n)));
  const taken = new Set<number>();
  const cell = (x: number, y: number, s: number): Place => ({ x: x / k, y: y / k, s: s / k });
  const places: Place[] = [];

  let big = Math.floor((k * k - n) / 3);
  // Coins opposés d'abord : les grands portraits ne se touchent pas.
  const spots: [number, number][] = [[0, 0], [k - 2, k - 2], [k - 2, 0], [0, k - 2]];
  for (const [x, y] of k > 2 ? spots : []) {
    if (big === 0) break;
    const cells = [y * k + x, y * k + x + 1, (y + 1) * k + x, (y + 1) * k + x + 1];
    if (cells.some((c) => taken.has(c))) continue;
    cells.forEach((c) => taken.add(c));
    places.push(cell(x, y, 2));
    big -= 1;
  }

  const blanks: Place[] = [];
  for (let c = 0; c < k * k; c += 1) {
    if (taken.has(c)) continue;
    (places.length < n ? places : blanks).push(cell(c % k, Math.floor(c / k), 1));
  }
  return { places, blanks };
}

/**
 * Place d'un portrait agrandi : autour de sa case, sans sortir du mur, en
 * laissant voir ses voisins et sans étirer une petite photo au point de la flouter.
 */
export function growPlace(p: Place, cover: number): Place {
  const s = Math.max(p.s, Math.min(0.86, Math.max(1.7 / cover, p.s * 1.5)));
  const fit = (v: number) => Math.min(1 - s, Math.max(0, v - (s - p.s) / 2));
  return { x: fit(p.x), y: fit(p.y), s };
}
