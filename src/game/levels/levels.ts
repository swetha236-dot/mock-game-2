import { SEAM_PATTERNS, type SeamPattern } from "../bobbin/SeamPatterns";
import { DEFAULT_THREAD_NODES, type ThreadNode, type Vec2 } from "../bobbin/types";
import { DEFAULT_SAND_SPOUTS, type SandSpout } from "../world/SandSpoutSystem";

export interface LevelDefinition {
  readonly id: string;
  readonly number: number;
  readonly name: string;
  readonly subtitle: string;
  readonly nodes: readonly ThreadNode[];
  readonly pattern: SeamPattern;
  readonly spoolMax: number;
  readonly wind: Readonly<Vec2>;
  readonly spouts: readonly Omit<SandSpout, "cooldown">[];
}

const LEVEL_1_NODES: readonly ThreadNode[] = [
  { id: "node-west", label: "A", x: 256, y: 286, radius: 19 },
  { id: "node-north", label: "B", x: 480, y: 178, radius: 19 },
  { id: "node-east", label: "C", x: 704, y: 286, radius: 19 },
  { id: "node-south", label: "D", x: 480, y: 394, radius: 19 },
];

export const LEVELS: readonly LevelDefinition[] = [
  {
    id: "level-1-first-loom",
    number: 1,
    name: "First Loom",
    subtitle: "Calm sanctum · No desert winds",
    nodes: LEVEL_1_NODES,
    pattern: SEAM_PATTERNS[0], // Sun Diamond
    spoolMax: 1800,
    wind: { x: 0, y: 0 },
    spouts: [],
  },
  {
    id: "level-2-sanctum-winds",
    number: 2,
    name: "Sanctum Winds",
    subtitle: "Active sand spouts · Watch your threads",
    nodes: DEFAULT_THREAD_NODES,
    pattern: SEAM_PATTERNS[1], // Sun Cross
    spoolMax: 1500,
    wind: { x: 0, y: 0 },
    spouts: DEFAULT_SAND_SPOUTS,
  },
];

export function getLevelByIndex(index: number): LevelDefinition {
  const safeIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
  return LEVELS[safeIndex];
}
