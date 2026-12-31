import { SEAM_PATTERNS, type SeamPattern } from "../bobbin/SeamPatterns";
import { DEFAULT_THREAD_NODES, type ThreadNode, type Vec2 } from "../bobbin/types";
import { DEFAULT_SAND_SPOUTS, type SandSpout } from "../world/SandSpoutSystem";
import type { SentryConfig } from "../world/SentrySystem";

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
  readonly sentries: readonly SentryConfig[];
}

const LEVEL_1_NODES: readonly ThreadNode[] = [
  { id: "node-west", label: "A", x: 256, y: 286, radius: 19 },
  { id: "node-north", label: "B", x: 480, y: 178, radius: 19 },
  { id: "node-east", label: "C", x: 704, y: 286, radius: 19 },
  { id: "node-south", label: "D", x: 480, y: 394, radius: 19 },
];

const LEVEL_2_NODES: readonly ThreadNode[] = [
  { id: "node-nw", label: "A", x: 270, y: 186, radius: 17 },
  { id: "node-n", label: "B", x: 480, y: 158, radius: 17 },
  { id: "node-ne", label: "C", x: 690, y: 186, radius: 17 },
  { id: "node-se", label: "D", x: 690, y: 386, radius: 17 },
  { id: "node-s", label: "E", x: 480, y: 414, radius: 17 },
  { id: "node-sw", label: "F", x: 270, y: 386, radius: 17 },
];

const LEVEL_2_PATTERN: SeamPattern = {
  id: "sanctum-seal",
  name: "Sanctum Seal",
  description: "Weave the six-node outer seal while resisting desert winds.",
  bonusPoints: 180,
  edges: [
    { fromId: "node-nw", toId: "node-n" },
    { fromId: "node-n", toId: "node-ne" },
    { fromId: "node-ne", toId: "node-se" },
    { fromId: "node-se", toId: "node-s" },
    { fromId: "node-s", toId: "node-sw" },
    { fromId: "node-sw", toId: "node-nw" },
  ],
};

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
    sentries: [],
  },
  {
    id: "level-2-sanctum-tempest",
    number: 2,
    name: "Sanctum Tempest",
    subtitle: "6-node seal · Active sentries & desert winds",
    nodes: LEVEL_2_NODES,
    pattern: LEVEL_2_PATTERN,
    spoolMax: 1550,
    wind: { x: 560, y: 120 },
    spouts: DEFAULT_SAND_SPOUTS,
    sentries: [
      { id: "sentry-upper", x: 340, y: 248, minX: 256, maxX: 704, speed: 68, hearingRadius: 136 },
      { id: "sentry-lower", x: 620, y: 326, minX: 256, maxX: 704, speed: 72, hearingRadius: 136 },
    ],
  },
  {
    id: "level-3-silent-citadel",
    number: 3,
    name: "Silent Citadel",
    subtitle: "Strong gusts · Dual sentries guard the hourglass loom",
    nodes: DEFAULT_THREAD_NODES,
    pattern: SEAM_PATTERNS[2], // Sand Hourglass
    spoolMax: 1400,
    wind: { x: 640, y: 160 },
    spouts: DEFAULT_SAND_SPOUTS,
    sentries: [
      { id: "sentry-west", x: 310, y: 242, minX: 256, maxX: 468, speed: 78, hearingRadius: 142 },
      { id: "sentry-east", x: 650, y: 330, minX: 492, maxX: 704, speed: 78, hearingRadius: 142 },
    ],
  },
];

export function getLevelByIndex(index: number): LevelDefinition {
  const safeIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
  return LEVELS[safeIndex];
}
