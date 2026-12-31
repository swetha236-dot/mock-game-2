/**
 * Wraps a focus index forward or backward within a list of interactive controls.
 */
export function moveFocusIndex(current: number, delta: number, count: number): number {
  if (count <= 0) {
    return -1;
  }
  return (((current + delta) % count) + count) % count;
}
