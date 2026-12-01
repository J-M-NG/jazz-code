import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import type { DiagramNode, DiagramNodeKind, DiagramSpec } from '../types/curriculum';

const KIND_ROLE: Record<DiagramNodeKind, string> = {
  browser: 'Runs in the visitor’s web browser. Anything sent here is public.',
  server: 'Runs privately on your backend server or serverless function.',
  database: 'Stores structured records permanently across restarts and devices.',
  ai: 'External language model API billed per token.',
  cache: 'Fast temporary memory that saves expensive lookups or calculations.',
  cdn: 'Global edge network serving static files from a city near the user.',
  queue: 'Holds slow background tasks so web requests can finish immediately.',
  user: 'The person interacting with your app from their phone or laptop.',
  secret: 'Private credential or environment configuration that must stay off GitHub and browsers.',
  external: 'Third-party service outside your app communicating over the network.',
};

const NODE_W = 148;
const NODE_H = 52;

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

function describeNode(node: DiagramNode): string {
  if (node.detail) return node.detail;
  const sub = node.sublabel ? ` (${node.sublabel})` : '';
  return `${node.label}${sub}: ${KIND_ROLE[node.kind]}`;
}

interface ArchitectureDiagramProps {
  spec: DiagramSpec;
}

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({ spec }) => {
  const [stepIndex, setStepIndex] = useState<number | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));
  const totalSteps = spec.edges.length;

  const activeEdge =
    stepIndex !== null && stepIndex >= 0 && stepIndex < totalSteps
      ? spec.edges[stepIndex]
      : null;

  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null;

  const handleSelectNode = (id: string) => {
    setStepIndex(null);
    setSelectedNodeId((prev) => (prev === id ? null : id));
  };

  const handleStep = (next: number) => {
    setSelectedNodeId(null);
    if (next < 0 || next >= totalSteps) {
      setStepIndex(null);
    } else {
      setStepIndex(next);
    }
  };

  const resetInspector = () => {
    setStepIndex(null);
    setSelectedNodeId(null);
  };

  let inspectorTitle = 'Overview';
  let inspectorBody = spec.caption;

  if (activeEdge && stepIndex !== null) {
    const fromNode = nodeMap.get(activeEdge.from);
    const toNode = nodeMap.get(activeEdge.to);
    const hopLabel = activeEdge.label ? ` (${activeEdge.label})` : '';
    inspectorTitle = `Step ${stepIndex + 1} of ${totalSteps}: ${fromNode?.label ?? activeEdge.from} -> ${toNode?.label ?? activeEdge.to}${hopLabel}`;
    if (activeEdge.detail) {
      inspectorBody = activeEdge.detail;
    } else if (activeEdge.danger) {
      inspectorBody = `Failure or blocked path between ${fromNode?.label ?? 'source'} and ${toNode?.label ?? 'destination'}. ${toNode ? describeNode(toNode) : ''}`;
    } else {
      inspectorBody = `${fromNode?.label ?? 'Source'} communicates with ${toNode?.label ?? 'destination'}${hopLabel}. ${toNode ? describeNode(toNode) : ''}`;
    }
  } else if (selectedNode) {
    inspectorTitle = selectedNode.label;
    inspectorBody = describeNode(selectedNode);
  }

  return (
    <figure className="jm-diagram">
      <div className="jm-diagram__toolbar">
        <figcaption className="jm-diagram__title">{spec.title}</figcaption>

        {totalSteps > 0 && (
          <div className="jm-cluster">
            {stepIndex === null ? (
              <button
                type="button"
                className="jm-button jm-button--secondary"
                onClick={() => handleStep(0)}
                style={{
                  padding: 'var(--jm-space-1) var(--jm-space-2)',
                  fontSize: 'var(--jm-font-size-xs)',
                }}
              >
                Step through flow (1/{totalSteps}) <ArrowRight size={13} aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="jm-button jm-button--secondary"
                  disabled={stepIndex === 0}
                  aria-label="Previous step"
                  onClick={() => handleStep(stepIndex - 1)}
                  style={{
                    padding: 'var(--jm-space-1) var(--jm-space-2)',
                    fontSize: 'var(--jm-font-size-xs)',
                  }}
                >
                  <ArrowLeft size={13} />
                </button>
                <span className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
                  {stepIndex + 1} / {totalSteps}
                </span>
                <button
                  type="button"
                  className="jm-button jm-button--secondary"
                  disabled={stepIndex >= totalSteps - 1}
                  aria-label="Next step"
                  onClick={() => handleStep(stepIndex + 1)}
                  style={{
                    padding: 'var(--jm-space-1) var(--jm-space-2)',
                    fontSize: 'var(--jm-font-size-xs)',
                  }}
                >
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  className="jm-button jm-button--ghost"
                  onClick={resetInspector}
                  style={{
                    padding: 'var(--jm-space-1) var(--jm-space-2)',
                    fontSize: 'var(--jm-font-size-xs)',
                  }}
                >
                  <RotateCcw size={12} aria-hidden="true" /> All
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="jm-diagram__canvas">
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
              id="jm-diagram-arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--jm-colour-accent)" />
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
            const isStepActive = stepIndex === idx;

            let stroke = 'var(--jm-colour-border-strong)';
            let markerEnd = 'url(#jm-diagram-arrow)';
            let strokeWidth = 1.5;

            if (edge.danger) {
              stroke = 'var(--jm-colour-error)';
              markerEnd = 'url(#jm-diagram-arrow-danger)';
              strokeWidth = isStepActive ? 2.75 : 1.75;
            } else if (isStepActive) {
              stroke = 'var(--jm-colour-accent)';
              markerEnd = 'url(#jm-diagram-arrow-active)';
              strokeWidth = 2.75;
            } else if (stepIndex === null) {
              stroke = 'var(--jm-colour-text-secondary)';
              strokeWidth = 1.75;
            }

            return (
              <g
                key={`${edge.from}-${edge.to}-${idx}`}
                style={{ cursor: 'pointer' }}
                onClick={() => handleStep(idx)}
              >
                <line
                  x1={sx}
                  y1={sy}
                  x2={ex}
                  y2={ey}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeDasharray={edge.dashed ? '5 4' : undefined}
                  markerEnd={markerEnd}
                />
                {edge.label && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x={-Math.max(28, edge.label.length * 3.9 + 10)}
                      y={-11}
                      width={Math.max(56, edge.label.length * 7.8 + 20)}
                      height={22}
                      rx={4}
                      fill={
                        isStepActive
                          ? 'var(--jm-colour-accent-container)'
                          : 'var(--jm-colour-surface)'
                      }
                      stroke={
                        edge.danger
                          ? 'var(--jm-colour-error)'
                          : isStepActive
                            ? 'var(--jm-colour-accent)'
                            : 'var(--jm-colour-border-strong)'
                      }
                      strokeWidth={isStepActive ? '1.5' : '1'}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="11"
                      fontWeight={isStepActive ? '700' : '500'}
                      fill={
                        edge.danger
                          ? 'var(--jm-colour-error-text)'
                          : isStepActive
                            ? 'var(--jm-colour-on-accent-container)'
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
            const isSelected = selectedNodeId === node.id;
            const isInActiveStep =
              activeEdge !== null &&
              (activeEdge.from === node.id || activeEdge.to === node.id);

            let stroke = 'var(--jm-colour-border-strong)';
            let fill = 'var(--jm-colour-surface)';
            let strokeWidth = 1.5;

            if (isSelected || isInActiveStep) {
              stroke =
                node.highlight === 'danger'
                  ? 'var(--jm-colour-error)'
                  : 'var(--jm-colour-accent)';
              fill =
                node.highlight === 'danger'
                  ? 'var(--jm-colour-error-background)'
                  : 'var(--jm-colour-accent-container)';
              strokeWidth = 2.25;
            } else if (node.highlight === 'danger') {
              stroke = 'var(--jm-colour-error)';
            } else if (node.highlight === 'good') {
              stroke = 'var(--jm-colour-success)';
            }

            return (
              <g
                key={node.id}
                transform={`translate(${x - NODE_W / 2}, ${y - NODE_H / 2})`}
                className="jm-diagram__node"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${node.label}`}
                aria-pressed={isSelected}
                onClick={() => handleSelectNode(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectNode(node.id);
                  }
                }}
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={6}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                />
                <text
                  x={NODE_W / 2}
                  y={node.sublabel ? 20 : 26}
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
                    y={36}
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
      </div>

      <div className="jm-diagram__inspector" aria-live="polite">
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 'var(--jm-space-2)',
            marginBottom: '2px',
          }}
        >
          <strong>{inspectorTitle}</strong>
          <span className="jm-secondary-text" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
            {selectedNode || activeEdge
              ? 'Select another box or "All" to reset'
              : 'Select any box to inspect its role'}
          </span>
        </div>
        <p style={{ margin: 0, color: 'var(--jm-colour-text-secondary)' }}>{inspectorBody}</p>
      </div>
    </figure>
  );
};
