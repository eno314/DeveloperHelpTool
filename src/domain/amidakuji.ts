export type Point = { col: number; row: number };

export const MAX_LINES = 15;
export const MIN_LINES = 2;
export const ROWS = 20;

export function generateHorizontalLines(
  numLines: number,
  rows: number,
  randomFn: () => number = Math.random,
): Point[] {
  const newLines: Point[] = [];
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < numLines - 1) {
      if (randomFn() > 0.6) {
        newLines.push({ col: c, row: r });
        c += 2;
      } else {
        c += 1;
      }
    }
  }
  return newLines;
}

export function getColPercent(col: number, numLines: number): number {
  if (numLines <= 1) return 50;
  return (col / (numLines - 1)) * 100;
}

export function getEndNodeArray(
  numLines: number,
  selectedPath: Point[] | null,
): boolean[] {
  const arr = Array(numLines).fill(false);
  if (selectedPath && selectedPath.length > 0) {
    const endPoint = selectedPath[selectedPath.length - 1];
    arr[endPoint.col] = true;
  }
  return arr;
}

export type SvgLine = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type AmidakujiSvgData = {
  verticalLines: SvgLine[];
  horizontalLines: SvgLine[];
  selectedPathPoints: string | null;
};

export function buildAmidakujiSvgData(
  numLines: number,
  horizontalLines: Point[],
  isGenerated: boolean,
  selectedPath: Point[] | null,
  height: number,
  rowSpacing: number,
  rows: number,
): AmidakujiSvgData {
  const getX = (col: number) => getColPercent(col, numLines);
  const getY = (row: number) => (row + 1) * rowSpacing;

  const verticalLines: SvgLine[] = [];
  for (let i = 0; i < numLines; i++) {
    const x = getX(i);
    verticalLines.push({ x1: x, y1: 0, x2: x, y2: height });
  }

  const mappedHorizontalLines: SvgLine[] = isGenerated
    ? horizontalLines.map((line) => {
      const y = getY(line.row);
      return {
        x1: getX(line.col),
        y1: y,
        x2: getX(line.col + 1),
        y2: y,
      };
    })
    : [];

  const selectedPathPoints = selectedPath && selectedPath.length > 0
    ? selectedPath
      .map((p) => {
        const y = p.row === -1 ? 0 : p.row === rows ? height : getY(p.row);
        return `${getX(p.col)},${y}`;
      })
      .join(" ")
    : null;

  return {
    verticalLines,
    horizontalLines: mappedHorizontalLines,
    selectedPathPoints,
  };
}

export function getPath(
  startIndex: number,
  horizontalLines: Point[],
  rows: number,
): Point[] {
  const path: Point[] = [];
  let currentCol = startIndex;

  path.push({ col: currentCol, row: -1 });

  for (let r = 0; r <= rows; r++) {
    const lineRight = horizontalLines.find(
      (l) => l.row === r && l.col === currentCol,
    );
    const lineLeft = horizontalLines.find(
      (l) => l.row === r && l.col === currentCol - 1,
    );

    if (lineRight) {
      path.push({ col: currentCol, row: r });
      currentCol += 1;
      path.push({ col: currentCol, row: r });
    } else if (lineLeft) {
      path.push({ col: currentCol, row: r });
      currentCol -= 1;
      path.push({ col: currentCol, row: r });
    }
  }

  path.push({ col: currentCol, row: rows });
  return path;
}
