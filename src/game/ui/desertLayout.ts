export interface DunePoint {
  readonly x: number;
  readonly y: number;
}

export interface MonolithSpec {
  readonly x: number;
  readonly baseY: number;
  readonly width: number;
  readonly height: number;
  readonly taper: number;
  readonly glyphCount: number;
  readonly glyphTint: "gold" | "teal";
  readonly cracked?: boolean;
  readonly tilt?: number;
}

/**
 * Generates deterministic dune ridge vertices spanning the full canvas width.
 */
export function buildDuneRidge(
  width: number,
  baseY: number,
  amplitude: number,
  frequency: number,
  phase: number,
  segments = 24,
): DunePoint[] {
  const safeSegments = Math.max(2, Math.floor(segments));
  const points: DunePoint[] = [];

  for (let i = 0; i <= safeSegments; i += 1) {
    const t = i / safeSegments;
    const x = t * width;
    const primary = Math.sin(t * Math.PI * frequency + phase) * amplitude;
    const secondary = Math.sin(t * Math.PI * (frequency * 2.1) + phase * 1.7) * (amplitude * 0.28);
    points.push({ x, y: baseY + primary + secondary });
  }

  return points;
}

/**
 * Returns curated sandstone monolith placements for menu and gameplay framing.
 */
export function getMonolithLayout(variant: "menu" | "gameplay" | "subtle"): MonolithSpec[] {
  if (variant === "menu") {
    return [
      { x: 112, baseY: 492, width: 76, height: 292, taper: 12, glyphCount: 4, glyphTint: "gold" },
      { x: 214, baseY: 468, width: 46, height: 186, taper: 8, glyphCount: 3, glyphTint: "teal", cracked: true },
      { x: 848, baseY: 496, width: 82, height: 312, taper: 14, glyphCount: 4, glyphTint: "gold" },
      { x: 744, baseY: 472, width: 48, height: 174, taper: 9, glyphCount: 3, glyphTint: "teal", cracked: true },
    ];
  }

  if (variant === "gameplay") {
    return [
      { x: 46, baseY: 500, width: 44, height: 220, taper: 7, glyphCount: 3, glyphTint: "teal" },
      { x: 914, baseY: 500, width: 44, height: 220, taper: 7, glyphCount: 3, glyphTint: "teal" },
    ];
  }

  return [
    { x: 78, baseY: 506, width: 58, height: 248, taper: 10, glyphCount: 3, glyphTint: "gold", cracked: true },
    { x: 882, baseY: 506, width: 58, height: 248, taper: 10, glyphCount: 3, glyphTint: "gold" },
  ];
}
