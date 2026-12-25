const CELL = 12;
const COLS = 64;
const ROWS = 6;

// Acak tetapi tetap sama di setiap render
const noise = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

let edgePath = '';
for (let y = 0; y < ROWS; y++) {
  for (let x = 0; x < COLS; x++) {
    if (noise(x, y) > (y + 0.4) / ROWS) {
      edgePath += `M${x * CELL} ${y * CELL}h${CELL}v${CELL}h-${CELL}z`;
    }
  }
}

/** Warna section sebelumnya yang luruh menjadi piksel di atas section ini. */
export function PixelEdge({ from }: { from: string }) {
  const id = `edge-${from.replace(/\W/g, '')}`;
  return (
    <svg
      aria-hidden="true"
      className="absolute top-0 inset-x-0 w-full pointer-events-none"
      height={ROWS * CELL}
      shapeRendering="crispEdges"
    >
      <pattern id={id} width={COLS * CELL} height={ROWS * CELL} patternUnits="userSpaceOnUse">
        <path d={edgePath} fill={from} />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
