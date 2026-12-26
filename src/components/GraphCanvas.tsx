import { DataSet } from 'vis-data';
import { Network, type Edge, type Node } from 'vis-network';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type FormEvent } from 'react';

import { findNodeByLabel, neighbors, searchNodes } from '../lib/graph';
import type { TrendNode, TrendEdge } from '../types';

interface GraphCanvasProps {
  nodes: TrendNode[];
  edges: TrendEdge[];
}

export interface GraphHandle {
  pick: (id: string) => void;
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const GraphCanvas = forwardRef<GraphHandle, GraphCanvasProps>(function GraphCanvas({ nodes, edges }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const container = containerRef.current;
    if (!container || nodes.length === 0) return;

    const maxCount = Math.max(...nodes.map((n) => n.count));
    const nodeById = new Map(nodes.map((n) => [n.id, n]));

    const visNodes = new DataSet<Node>(
      nodes.map((n) => {
        const intensity = 0.5 + 0.5 * (n.count / maxCount);
        return {
          id: n.id,
          label: n.label,
          value: n.count,
          color: {
            background: `rgba(${Math.round(28 + 62 * intensity)}, ${Math.round(63 + 146 * intensity)}, ${Math.round(87 + 168 * intensity)}, ${0.85 * intensity + 0.15})`,
            border: 'rgba(173, 230, 255, 0.9)',
            highlight: { background: '#8fe3ff', border: '#e6f7ff' },
            hover: { background: '#7fdcff', border: '#e6f7ff' },
          },
          font: { color: '#dbe9f5', face: 'IBM Plex Mono', size: 13, strokeWidth: 3, strokeColor: '#08111d' },
        };
      }),
    );

    const validEdges = edges.filter((e) => nodeById.has(e.source) && nodeById.has(e.target));
    const visEdges = new DataSet<Edge>(
      validEdges.map((e) => ({
        from: e.source,
        to: e.target,
        value: e.weight,
        color: { color: 'rgba(28, 63, 87, 0.65)', highlight: '#5ad1ff', hover: '#5ad1ff' },
        smooth: { enabled: true, type: 'continuous', roundness: 0.2 },
      })),
    );

    const network = new Network(
      container,
      { nodes: visNodes, edges: visEdges },
      {
        nodes: {
          shape: 'dot',
          scaling: { min: 8, max: 46 },
          borderWidth: 1.5,
          shadow: { enabled: true, color: 'rgba(90,209,255,0.35)', size: 14, x: 0, y: 0 },
        },
        edges: {
          scaling: { min: 0.6, max: 5 },
          smooth: { enabled: true, type: 'continuous', roundness: 0.2 },
        },
        interaction: { hover: true, tooltipDelay: 0, dragView: true, zoomView: true },
        physics: {
          solver: 'forceAtlas2Based',
          forceAtlas2Based: {
            gravitationalConstant: -70,
            centralGravity: 0.012,
            springLength: 140,
            springConstant: 0.18,
            damping: 0.55,
            avoidOverlap: 0.6,
          },
          stabilization: { iterations: 250, fit: true },
          minVelocity: 0.75,
          maxVelocity: 30,
          adaptiveTimestep: true,
        },
      },
    );
    networkRef.current = network;

    network.on('hoverNode', (params) => setHoverId(params.node));
    network.on('blurNode', () => setHoverId(null));
    network.on('click', (params) => setSelectedId(params.nodes[0] ?? null));
    network.on('dragStart', (params) => {
      if (params.nodes.length) setSelectedId(params.nodes[0]);
    });

    return () => {
      networkRef.current = null;
      network.destroy();
    };
  }, [nodes, edges]);

  const close = () => {
    setSelectedId(null);
    networkRef.current?.unselectAll();
  };

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const pick = (id: string) => {
    setSelectedId(id);
    const network = networkRef.current;
    const { clientWidth = 0, clientHeight = 0 } = containerRef.current ?? {};
    network?.selectNodes([id]);
    network?.focus(id, {
      scale: 1.2,
      offset: { x: 0, y: clientWidth < 640 ? clientHeight * -0.25 : 0 },
      animation: prefersReducedMotion() ? false : { duration: 600, easingFunction: 'easeInOutQuad' },
    });
  };

  useImperativeHandle(ref, () => ({
    pick: (id) => {
      containerRef.current?.scrollIntoView({
        block: 'nearest',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
      pick(id);
    },
  }));

  const results = searchNodes(nodes, query);
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const shown = nodeById.get(selectedId ?? hoverId ?? '');
  const related = selectedId ? neighbors(selectedId, nodes, edges) : [];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const target = findNodeByLabel(nodes, query) ?? results[0];
    if (target) pick(target.id);
  };

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        role="img"
        aria-label={`grafo com ${nodes.length} tecnologias e ${edges.length} conexões`}
        className="h-full w-full"
      />

      <form role="search" onSubmit={submit} className="absolute top-4 left-4 right-4 font-mono text-xs sm:right-auto sm:w-80">
        <label htmlFor="busca-tecnologia" className="sr-only">
          buscar tecnologia
        </label>
        <input
          id="busca-tecnologia"
          type="search"
          list="tecnologias"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="buscar tecnologia"
          className="min-h-10 w-full rounded border border-accent-dim/40 bg-ink/80 px-3 text-paper placeholder:text-paper-dim backdrop-blur-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        />
        <datalist id="tecnologias">
          {nodes.map((n) => (
            <option key={n.id} value={n.label} />
          ))}
        </datalist>
        {query.trim() && results.length === 0 && <p className="mt-1 text-alarm">nada encontrado</p>}
      </form>

      <div
        className={`absolute bottom-4 left-4 max-h-[60%] min-w-[220px] max-w-[calc(100%-2rem)] overflow-y-auto rounded border border-accent-dim/40 bg-ink/80 px-4 py-3 font-mono text-xs backdrop-blur-sm ${
          selectedId ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {shown ? (
          <div className="rise-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-accent text-shadow-glow text-sm font-semibold">{shown.label}</div>
                <div className="text-paper-dim mt-1">{shown.count} posts</div>
                <div className="text-paper-dim">{shown.tabcoins} tabcoins</div>
              </div>
              {selectedId && (
                <button
                  type="button"
                  aria-label="fechar"
                  onClick={close}
                  className="-mr-2 -mt-2 flex min-h-10 min-w-10 items-center justify-center text-paper-dim hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  ×
                </button>
              )}
            </div>

            {related.length > 0 && (
              <div className="mt-3 border-t border-accent-dim/30 pt-3">
                <div className="text-paper-dim mb-1">mais citadas junto com</div>
                <ul>
                  {related.map(({ node, weight }) => (
                    <li key={node.id}>
                      <button
                        type="button"
                        onClick={() => pick(node.id)}
                        className="flex min-h-10 w-full items-center justify-between gap-3 rounded px-2 text-left text-paper hover:bg-accent/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <span>{node.label}</span>
                        <span className="text-paper-dim">{weight}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="text-paper-dim">passe o mouse ou toque em um nó</div>
        )}
      </div>
    </div>
  );
});
