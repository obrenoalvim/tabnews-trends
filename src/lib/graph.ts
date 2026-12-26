import type { TrendEdge, TrendNode } from '../types';

export interface Neighbor {
  node: TrendNode;
  weight: number;
}

function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function findNodeByLabel(nodes: TrendNode[], query: string): TrendNode | undefined {
  const target = normalize(query);
  return nodes.find((n) => normalize(n.label) === target);
}

export function searchNodes(nodes: TrendNode[], query: string): TrendNode[] {
  const term = normalize(query);
  if (!term) return [];
  return nodes.filter((n) => normalize(n.label).includes(term));
}

export function neighbors(id: string, nodes: TrendNode[], edges: TrendEdge[], limit = 5): Neighbor[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const result: Neighbor[] = [];
  for (const edge of edges) {
    if (edge.source !== id && edge.target !== id) continue;
    const node = byId.get(edge.source === id ? edge.target : edge.source);
    if (node) result.push({ node, weight: edge.weight });
  }
  return result.sort((a, b) => b.weight - a.weight).slice(0, limit);
}
