import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildGraph, matchKeywords } from '../scripts/fetch-data.mjs';

const labels = (text) => [...matchKeywords(text)];

test('o termo maior ganha do menor', () => {
  assert.deepEqual(labels('App em React Native'), ['React Native']);
  assert.deepEqual(labels('React Native ou React?'), ['React Native', 'React']);
  assert.deepEqual(labels('Node.js, C++ e C#'), ['Node.js', 'C++', 'C#']);
});

test('singular, plural e grafias de microsserviços contam', () => {
  for (const text of ['Microservices', 'microserviço', 'Microsserviços'])
    assert.deepEqual(labels(text), ['Microservices']);
  assert.deepEqual(labels('melhores LLMs'), ['IA/LLM']);
});

test('pedaço de palavra não conta', () => {
  assert.deepEqual(labels('gíria, digital e javali'), []);
});

test('o mês que ainda não acabou fica fora do crescimento', () => {
  const post = (published_at) => ({ title: 'Rust', published_at });
  const full = ['2026-05', '2026-06', '2026-07', '2026-08'].flatMap((month) => [post(`${month}-01`), post(`${month}-20`)]);
  const { recentMonths, previousMonths, trending } = buildGraph([...full, post('2026-09-02')], {}, new Date('2026-09-10'));
  assert.deepEqual(recentMonths, ['2026-07', '2026-08']);
  assert.deepEqual(previousMonths, ['2026-05', '2026-06']);
  assert.equal(trending[0].growthPct, 0);
});
