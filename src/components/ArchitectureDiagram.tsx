import React from 'react';
import type { DiagramNodeKind, DiagramSpec } from '../types/curriculum';

const KIND_BADGE: Record<DiagramNodeKind, string> = {
  browser: 'WEB',
  server: 'API',
  database: 'DB',
  ai: 'AI',
  cache: 'FAST',
  cdn: 'EDGE',
  queue: 'JOB',
  user: 'YOU',
  secret: 'KEY',
  external: 'EXT',
};

const NODE_W = 132;
const NODE_H = 48;

function getNodeCenter(col: number, row: number): { x: number; y: number } {
  return {
    x: 80 + col * 160,
    y: 48 + row * 72,
  };
}

function getEdgeEndpoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { sx: number; sy: number; ex: number; ey: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) {
    return { sx: x1, sy: y1, ex: x2, ey: y2 };
  }

  const halfW = NODE_W / 2 + 3;
  const halfH = NODE_H / 2 + 3;

  const scale1 = Math.min(
    dx !== 0 ? halfW / Math.abs(dx) : Infinity,
    dy !== 0 ? halfH / Math.abs(dy) : Infinity
  );

  const scale2 = Math.min(
    dx !== 0 ? (halfW + 4) / Math.abs(dx) : Infinity,
    dy !== 0 ? (halfH + 4) / Math.abs(dy) : Infinity
  );

  return {
    sx: x1 + dx * scale1,
    sy: y1 + dy * scale1,
    ex: x2 - dx * scale2,
    ey: y2 - dy * scale2,
  };
}

interface ArchitectureDiagramProps {
  spec: DiagramSpec;
}

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({ spec }) => {
  const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));

  return (
    <div className="jc-diagram-wrap">
      <div className="jc-diagram-title">{spec.title}</div>
      <svg
        viewBox="0 0 640 240"
        width="100%"
        role="img"
        aria-label={spec.title}
        style={{ display: 'block', maxHeight: '260px' }}
      >
        <defs>
          <marker
            id="jc-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--jc-text-muted)" />
          </marker>
          <marker
            id="jc-arrow-danger"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--jc-danger)" />
          </marker>
        </defs>

        {spec.edges.map((edge, idx) => {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          if (!fromNode || !toNode) return null;

          const p1 = getNodeCenter(fromNode.col, fromNode.row);
          const p2 = getNodeCenter(toNode.col, toNode.row);
          const { sx, sy, ex, ey } = getEdgeEndpoints(p1.x, p1.y, p2.x, p2.y);

          const mx = (sx + ex) / 2;
          const my = (sy + ey) / 2;
          const stroke = edge.danger ? 'var(--jc-danger)' : 'var(--jc-text-muted)';
          const markerEnd = edge.danger ? 'url(#jc-arrow-danger)' : 'url(#jc-arrow)';

          return (
            <g key={`${edge.from}-${edge.to}-${idx}`}>
              <line
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke={stroke}
                strokeWidth="2"
                strokeDasharray={edge.dashed ? '5 4' : undefined}
                markerEnd={markerEnd}
              />
              {edge.label && (
                <g transform={`translate(${mx}, ${my})`}>
                  <rect
                    x={-Math.max(24, edge.label.length * 3.6 + 8)}
                    y={-10}
                    width={Math.max(48, edge.label.length * 7.2 + 16)}
                    height={20}
                    rx={6}
                    fill="var(--jc-surface)"
                    stroke={edge.danger ? 'var(--jc-danger)' : 'var(--jc-border-strong)'}
                    strokeWidth="1"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="10"
                    fontWeight="600"
                    fill={edge.danger ? 'var(--jc-danger)' : 'var(--jc-text)'}
                  >
                    {edge.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {spec.nodes.map((node) => {
          const { x, y } = getNodeCenter(node.col, node.row);
          let stroke = 'var(--jc-border-strong)';
          let fill = 'var(--jc-surface-elevated)';
          let badgeFill = 'var(--jc-surface)';
          let badgeText = 'var(--jc-text-muted)';

          if (node.highlight === 'good') {
            stroke = 'var(--jc-primary)';
            badgeFill = 'var(--jc-primary-soft)';
            badgeText = 'var(--jc-primary)';
          } else if (node.highlight === 'danger') {
            stroke = 'var(--jc-danger)';
            badgeFill = 'var(--jc-danger-soft)';
            badgeText = 'var(--jc-danger)';
          } else if (node.highlight === 'accent') {
            stroke = 'var(--jc-accent)';
            badgeFill = 'var(--jc-accent-soft)';
            badgeText = 'var(--jc-accent)';
          }

          return (
            <g key={node.id} transform={`translate(${x - NODE_W / 2}, ${y - NODE_H / 2})`}>
              <rect
                width={NODE_W}
                height={NODE_H}
                rx={10}
                fill={fill}
                stroke={stroke}
                strokeWidth="1.75"
              />
              <rect x={8} y={8} width={34} height={14} rx={4} fill={badgeFill} />
              <text
                x={25}
                y={15}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="8.5"
                fontWeight="700"
                fill={badgeText}
              >
                {KIND_BADGE[node.kind]}
              </text>
              <text
                x={NODE_W / 2}
                y={node.sublabel ? 30 : 34}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11.5"
                fontWeight="700"
                fill="var(--jc-text)"
              >
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={NODE_W / 2}
                  y={41}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="9"
                  fill="var(--jc-text-muted)"
                >
                  {node.sublabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="jc-diagram-caption">{spec.caption}</div>
    </div>
  );
};
