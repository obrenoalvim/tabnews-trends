import { useRef } from 'react';

import data from './data/tabnews-trends.json';
import { GraphCanvas, type GraphHandle } from './components/GraphCanvas';
import { InsightCard } from './components/InsightCard';
import { StatBar } from './components/StatBar';
import { TrendingPanel } from './components/TrendingPanel';
import type { TrendsData } from './types';

const trends = data as TrendsData;

export default function App() {
  const graph = useRef<GraphHandle>(null);

  return (
    <div className="boot-flicker flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <header className="relative overflow-hidden border-accent-dim/30 border-b px-6 py-5">
        <div className="blueprint-grid grain pointer-events-none absolute inset-0" />
        <h1 className="text-shadow-glow font-mono text-2xl font-semibold text-accent">
          &gt; tabnews_trends
          <span className="cursor-blink text-accent">_</span>
        </h1>
        <p className="mt-1 font-mono text-xs text-paper-dim">
          grafo de tecnologias mencionadas no histórico completo do TabNews
        </p>
      </header>

      <StatBar
        postsAnalyzed={trends.postsAnalyzed}
        from={trends.dateRange.from}
        to={trends.dateRange.to}
        generatedAt={trends.generatedAt}
      />

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:min-h-0 lg:auto-rows-fr lg:grid-cols-[1fr_380px] lg:overflow-hidden">
        <section className="border-accent-dim/30 relative h-[65vh] min-h-[420px] min-w-0 overflow-hidden lg:h-auto rounded border bg-black/30">
          <div className="blueprint-grid pointer-events-none absolute inset-0" />
          <GraphCanvas ref={graph} nodes={trends.nodes} edges={trends.edges} />
        </section>

        <aside className="min-w-0 space-y-4 lg:min-h-0 lg:overflow-y-auto">
          <InsightCard insights={trends.insights} />
          <TrendingPanel
            entries={trends.trending}
            nodes={trends.nodes}
            onPick={(id) => graph.current?.pick(id)}
          />
          <p className="px-1 font-mono text-[11px] leading-relaxed text-paper-dim">
            extraído do título dos posts (heurística por palavra-chave, não NLP). tamanho do nó = nº de posts
            mencionando o termo. espessura da conexão = nº de posts que citam os dois termos juntos.
          </p>
        </aside>
      </main>
    </div>
  );
}
