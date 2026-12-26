import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findNodeByLabel, neighbors, searchNodes } from '../src/lib/graph.ts';

const nodes = [
  { id: 'js', label: 'JavaScript', count: 10, tabcoins: 1 },
  { id: 'ts', label: 'TypeScript', count: 8, tabcoins: 2 },
  { id: 'rust', label: 'Rust', count: 5, tabcoins: 1 },
  { id: 'cafe', label: 'Café', count: 3, tabcoins: 0 },
];
const edges = [
  { source: 'js', target: 'ts', weight: 4 },
  { source: 'rust', target: 'js', weight: 2 },
  { source: 'cafe', target: 'js', weight: 9 },
  { source: 'rust', target: 'ts', weight: 1 },
];

test('busca ignora maiúsculas e acentos', () => {
  assert.deepEqual(searchNodes(nodes, 'java').map((n) => n.id), ['js']);
  assert.deepEqual(searchNodes(nodes, 'CAFE').map((n) => n.id), ['cafe']);
  assert.deepEqual(searchNodes(nodes, '  '), []);
  assert.deepEqual(searchNodes(nodes, 'cobol'), []);
  assert.equal(findNodeByLabel(nodes, 'rust')?.id, 'rust');
});

test('vizinhos vêm da maior conexão para a menor, com limite', () => {
  assert.deepEqual(neighbors('js', nodes, edges).map((n) => [n.node.id, n.weight]), [
    ['cafe', 9],
    ['ts', 4],
    ['rust', 2],
  ]);
  assert.deepEqual(neighbors('js', nodes, edges, 1).map((n) => n.node.id), ['cafe']);
});
