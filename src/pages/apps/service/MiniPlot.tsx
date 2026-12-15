import { Plot } from "./styles";

const plotPoints = {
  memory: "0,101 52,98 94,99 140,92 186,90 232,88 281,80 328,74 376,80 420,83 466,86 512,85",
  cpu: "0,114 46,118 92,109 140,102 186,106 232,98 279,74 326,18 372,52 419,87 465,106 512,102",
};
export function MiniPlot({ kind, restart = false }: { kind: keyof typeof plotPoints; restart?: boolean }) {
  return (
    <Plot
      viewBox="0 0 512 140"
      preserveAspectRatio="none"
      role="img"
      aria-label="최근 24시간 사용량 그래프"
    >
      {[0, 47, 93, 139].map((y) => (
        <line key={y} x1="0" x2="512" y1={y} y2={y} />
      ))}
      <polyline points={plotPoints[kind]} />
      {restart && <line className="restart" x1="349" x2="349" y1="0" y2="140" />}
    </Plot>
  );
}
