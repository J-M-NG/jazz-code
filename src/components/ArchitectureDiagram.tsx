import React from 'react';
import type { DiagramNodeKind, DiagramSpec } from '../types/curriculum';

const KIND_BADGE: Record<DiagramNodeKind, string> = {
  browser: 'Web',
  server: 'API',
  database: 'DB',
  ai: 'AI',
  cache: 'Cache',
  cdn: 'Edge',
  queue: 'Queue',
  user: 'You',
  secret: 'Key',
  external: 'Ext',
};

const NODE_W = 148;
const NODE_H = 54;

function getNodeCenter(col: number, row: number): { x: number; y: number } {
  return {
    x: 84 + col * 156,
    y: 44 + row * 76,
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
    dx !== 0 ? (halfW + 5) / Math.abs(dx) : Infinity,
    dy !== 0 ? (halfH + 5) / Math.abs(dy) : Infinity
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
    <figure className="jm-diagram" style={{ margin: 0 }}>
      <figcaption className="jm-diagram__title">{spec.title}</figcaption>
      <svg
        viewBox="0 0 640 240"
        width="100%"
        role="img"
        aria-label={spec.title}
        style={{ display: 'block', height: 'auto' }}
      >
        <defs>
          <marker
            id="jm-diagram-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--jm-colour-text-secondary)" />
          </marker>
          <marker
            id="jm-diagram-arrow-danger"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--jm-colour-error)" />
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
          const stroke = edge.danger
            ? 'var(--jm-colour-error)'
            : 'var(--jm-colour-text-secondary)';
          const markerEnd = edge.danger
            ? 'url(#jm-diagram-arrow-danger)'
            : 'url(#jm-diagram-arrow)';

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
                    x={-Math.max(28, edge.label.length * 4 + 10)}
                    y={-11}
                    width={Math.max(56, edge.label.length * 8 + 20)}
                    height={22}
                    rx={6}
                    fill="var(--jm-colour-surface)"
                    stroke={
                      edge.danger
                        ? 'var(--jm-colour-error)'
                        : 'var(--jm-colour-border-strong)'
                    }
                    strokeWidth="1"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="11"
                    fontWeight="600"
                    fill={
                      edge.danger
                        ? 'var(--jm-colour-error-text)'
                        : 'var(--jm-colour-text)'
                    }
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
          let stroke = 'var(--jm-colour-border-strong)';
          const fill = 'var(--jm-colour-surface)';
          let badgeFill = 'var(--jm-colour-surface-sunken)';
          let badgeText = 'var(--jm-colour-text-secondary)';

          if (node.highlight === 'good') {
            stroke = 'var(--jm-colour-success)';
            badgeFill = 'var(--jm-colour-success-background)';
            badgeText = 'var(--jm-colour-success-text)';
          } else if (node.highlight === 'danger') {
            stroke = 'var(--jm-colour-error)';
            badgeFill = 'var(--jm-colour-error-background)';
            badgeText = 'var(--jm-colour-error-text)';
          } else if (node.highlight === 'accent') {
            stroke = 'var(--jm-colour-accent)';
            badgeFill = 'var(--jm-colour-accent-container)';
            badgeText = 'var(--jm-colour-on-accent-container)';
          }

          return (
            <g key={node.id} transform={`translate(${x - NODE_W / 2}, ${y - NODE_H / 2})`}>
              <rect
                width={NODE_W}
                height={NODE_H}
                rx={8}
                fill={fill}
                stroke={stroke}
                strokeWidth="1.75"
              />
              <rect x={8} y={7} width={40} height={15} rx={4} fill={badgeFill} />
              <text
                x={28}
                y={14.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.5"
                fontWeight="700"
                fill={badgeText}
              >
                {KIND_BADGE[node.kind]}
              </text>
              <text
                x={NODE_W / 2}
                y={node.sublabel ? 31 : 36}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="12.5"
                fontWeight="700"
                fill="var(--jm-colour-text)"
              >
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={NODE_W / 2}
                  y={44}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="10.5"
                  fill="var(--jm-colour-text-secondary)"
                >
                  {node.sublabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="jm-diagram__caption">{spec.caption}</p>
    </figure>
  );
};
