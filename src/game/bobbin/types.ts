export interface Vec2 {
  x: number;
  y: number;
}

export interface PlayfieldBounds {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export interface ThreadNode {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

export interface ThreadLink {
  readonly id: string;
  readonly fromId: string;
  readonly toId: string;
}

export interface BobbinInput {
  readonly moveX: number;
  readonly moveY: number;
}

export interface BobbinConfig {
  readonly bounds: PlayfieldBounds;
  readonly moveSpeed?: number;
  readonly accel?: number;
  readonly friction?: number;
  readonly bobbinRadius?: number;
  readonly grabRadius?: number;
  readonly maxThreadLength?: number;
  /** When true, completing a link keeps the bobbin anchored on the destination node for chained weaving. */
  readonly chainLinks?: boolean;
}

export type ThreadActionResult =
  | { readonly type: "none" }
  | { readonly type: "anchored"; readonly node: ThreadNode }
  | { readonly type: "linked"; readonly from: ThreadNode; readonly to: ThreadNode; readonly link: ThreadLink }
  | { readonly type: "cancelled" }
  | { readonly type: "already-linked"; readonly from: ThreadNode; readonly to: ThreadNode }
  | { readonly type: "out-of-range" };

export interface BobbinSnapshot {
  readonly position: Readonly<Vec2>;
  readonly velocity: Readonly<Vec2>;
  readonly activeAnchorId: string | null;
  readonly nearbyNodeId: string | null;
  readonly threadTension: number;
  readonly threadLength: number;
  readonly maxThreadLength: number;
  readonly windingAngle: number;
  readonly totalWoundDistance: number;
  readonly links: readonly ThreadLink[];
  readonly linkCount: number;
}

export const SANCTUM_BOUNDS: PlayfieldBounds = {
  left: 62,
  right: 898,
  top: 116,
  bottom: 454,
};

export const DEFAULT_THREAD_NODES: readonly ThreadNode[] = [
  { id: "node-west", label: "A", x: 232, y: 286, radius: 18 },
  { id: "node-north", label: "B", x: 480, y: 174, radius: 18 },
  { id: "node-east", label: "C", x: 728, y: 286, radius: 18 },
  { id: "node-south", label: "D", x: 480, y: 398, radius: 18 },
  { id: "node-center", label: "E", x: 480, y: 286, radius: 18 },
];
