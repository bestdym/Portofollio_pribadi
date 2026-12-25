import { useMemo } from 'react';
import { ICONS, PIXEL_COLORS, type IconName } from '../../lib/pixelArt';

export function PixelIcon({ name, size = 5 }: { name: IconName; size?: number }) {
  const rows: string[] = ICONS[name];
  const paths = useMemo(() => {
    const byColor: Record<string, string> = {};
    rows.forEach((row, y) =>
      [...row].forEach((key, x) => {
        if (key !== '.') byColor[key] = `${byColor[key] ?? ''}M${x} ${y}h1v1h-1z`;
      })
    );
    return Object.entries(byColor);
  }, [rows]);

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      width={rows[0].length * size}
      height={rows.length * size}
      shapeRendering="crispEdges"
    >
      {paths.map(([key, d]) => (
        <path key={key} d={d} fill={PIXEL_COLORS[key]} />
      ))}
    </svg>
  );
}
