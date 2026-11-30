export function createElevation(
  seed?: number,
): (u: number, v: number, time: number) => number;

export function traceContours(
  grid: {
    field: ArrayLike<number>;
    columns: number;
    rows: number;
    cell: number;
    left: number;
    top: number;
    interval: number;
  },
  emit: (step: number, x1: number, y1: number, x2: number, y2: number) => void,
): void;
