import { motion } from 'framer-motion';
import {
  Bot,
  User,
  AlertTriangle,
  RotateCcw,
  FileSearch,
  Type,
  AlignLeft,
  Sigma,
  Rows3,
  Clock,
  SlidersHorizontal,
  Info,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import type { AnalysisResult, ModelContribution } from '@/types/analysis';

const MODEL_COLORS = ['#38bdf8', '#7c5cff', '#34d399'];

function formatPct(value: number): string {
  const pct = value * 100;
  if (pct === 0 || pct === 100) return `${pct.toFixed(0)}%`;
  if (pct < 10) return `${pct.toFixed(2)}%`;
  return `${pct.toFixed(1)}%`;
}

export default function ResultsDashboard({ result }: { result: AnalysisResult }) {
  const isAI = result.classification === 'ai';
  const thresholdPct = Number((result.threshold * 100).toFixed(2));

  const comparisonData = [
    { name: 'AI-generated', value: Number((result.aiProbability * 100).toFixed(2)) },
    { name: 'Human-written', value: Number((result.humanProbability * 100).toFixed(2)) },
  ];

  const modelChartData = result.modelContributions.map((m) => ({
    name: m.name.replace('TF-IDF + ', 'TF-IDF ').replace('Embeddings + ', ''),
    aiPct: Number((m.aiProbability * 100).toFixed(2)),
    weightedPct: Number((m.weightedContribution * 100).toFixed(2)),
  }));

  return (
    <div className="mt-10 space-y-6">
      {result.warnings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          {result.warnings.map((warning, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-4 py-3.5"
            >
              <Info size={16} className="text-amber-300 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-200/90 leading-relaxed">{warning}</p>
            </div>
          ))}
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <VerdictCard result={result} isAI={isAI} />
        <ProbabilityCard
          result={result}
          comparisonData={comparisonData}
          thresholdPct={thresholdPct}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ContributionCard contributions={result.modelContributions} chartData={modelChartData} />
        <StatsCard result={result} />
      </div>

      <SummaryCard result={result} isAI={isAI} />
    </div>
  );
}

function VerdictCard({ result, isAI }: { result: AnalysisResult; isAI: boolean }) {
  const marginPct = result.marginFromThreshold * 100;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="lg:col-span-2 glass-panel p-8 relative overflow-hidden"
    >
      <div
        className={`absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-25 ${
          isAI ? 'bg-violet' : 'bg-azure'
        }`}
      />
      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <p className="section-label !text-[11px]">Ensemble Classification</p>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
            <Clock size={11} />
            {Math.round(result.latencyMs)} ms
          </span>
        </div>

        <div className="mt-5 flex items-center gap-5">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center border shrink-0 ${
              isAI ? 'bg-violet/15 border-violet/30' : 'bg-azure/15 border-azure/30'
            }`}
          >
            {isAI ? (
              <Bot size={30} className="text-violet-soft" />
            ) : (
              <User size={30} className="text-azure" />
            )}
          </div>
          <div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {isAI ? 'AI-generated' : 'Human-written'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-400">
              Score {result.ensembleScore.toFixed(4)} vs threshold {result.threshold.toFixed(5)}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-night-900/60 border border-white/[0.06] px-3.5 py-3">
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <SlidersHorizontal size={11} className="text-violet-soft" />
              Frozen threshold
            </p>
            <p className="mt-1 font-mono text-base font-semibold text-white">
              {result.threshold.toFixed(5)}
            </p>
          </div>
          <div className="rounded-xl bg-night-900/60 border border-white/[0.06] px-3.5 py-3">
            <p className="text-[11px] text-slate-500">Margin from cutoff</p>
            <p className="mt-1 font-mono text-base font-semibold text-white">
              {isAI ? '+' : '-'}
              {marginPct.toFixed(2)} pts
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-xl bg-night-900/60 border border-white/[0.06] px-4 py-3">
          <AlertTriangle size={15} className="text-amber-300/80 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-400 leading-relaxed">
            This is a probabilistic estimate from a trained classifier, not proof of authorship.
            Always combine it with human judgment.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function ProbabilityCard({
  result,
  comparisonData,
  thresholdPct,
}: {
  result: AnalysisResult;
  comparisonData: { name: string; value: number }[];
  thresholdPct: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 }}
      className="lg:col-span-3 glass-panel p-8"
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="section-label !text-[11px]">Probability comparison</p>
        <p className="text-[11px] font-mono text-slate-500">
          Dashed line: AI decision threshold ({thresholdPct}%)
        </p>
      </div>
      <div className="mt-6 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparisonData} layout="vertical" margin={{ top: 4, right: 30, bottom: 4, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 100]}
              tick={{ fill: '#64748b', fontSize: 11 }}
              tickFormatter={(v) => `${v}%`}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={112}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              contentStyle={{
                background: '#111427',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                fontSize: 12,
                color: '#e2e8f0',
              }}
              formatter={(v) => [`${v}%`, 'Probability']}
            />
            <ReferenceLine
              x={thresholdPct}
              stroke="#fbbf24"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <Bar dataKey="value" radius={[8, 8, 8, 8]} barSize={36}>
              <Cell fill="#7c5cff" />
              <Cell fill="#38bdf8" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-night-900/60 border border-white/[0.06] px-4 py-3.5 text-center">
          <p className="font-mono text-2xl font-bold text-violet-soft">
            {formatPct(result.aiProbability)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">AI probability (ensemble score)</p>
        </div>
        <div className="rounded-xl bg-night-900/60 border border-white/[0.06] px-4 py-3.5 text-center">
          <p className="font-mono text-2xl font-bold text-azure">
            {formatPct(result.humanProbability)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Human probability</p>
        </div>
      </div>
    </motion.div>
  );
}

function ContributionCard({
  contributions,
  chartData,
}: {
  contributions: ModelContribution[];
  chartData: { name: string; aiPct: number; weightedPct: number }[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.14 }}
      className="glass-panel p-8"
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="section-label !text-[11px]">Individual model outputs</p>
        <p className="text-[11px] font-mono text-slate-500">AI prob vs weighted share</p>
      </div>

      <div className="mt-5 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickFormatter={(v) => `${v}%`}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              contentStyle={{
                background: '#111427',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                fontSize: 12,
                color: '#e2e8f0',
              }}
              formatter={(v, name) => [
                `${v}%`,
                name === 'AI Probability' ? 'Model AI probability' : 'Weighted contribution',
              ]}
            />
            <Bar dataKey="aiPct" name="AI Probability" fill="#7c5cff" radius={[6, 6, 0, 0]} maxBarSize={28} />
            <Bar dataKey="weightedPct" name="Weighted Share" fill="#38bdf8" radius={[6, 6, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 space-y-3">
        {contributions.map((m, i) => (
          <div
            key={m.id}
            className="rounded-xl bg-night-900/50 border border-white/[0.05] px-4 py-3"
          >
            <div className="flex items-start gap-2.5">
              <span
                className="mt-1.5 w-2 h-2 rounded-full shrink-0"
                style={{ background: MODEL_COLORS[i % MODEL_COLORS.length] }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <p className="text-[13px] font-medium text-slate-200">{m.name}</p>
                  <span className="font-mono text-[11px] text-violet-soft bg-violet/10 border border-violet/20 rounded-full px-2 py-0.5">
                    Weight {Math.round(m.weight * 100)}%
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-400">
                  <span>AI: {formatPct(m.aiProbability)}</span>
                  <span>Human: {formatPct(m.humanProbability)}</span>
                  <span className="text-azure-soft">
                    Contrib: {m.weightedContribution.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function StatsCard({ result }: { result: AnalysisResult }) {
  const stats = [
    { icon: Type, label: 'Words', value: result.stats.words.toLocaleString() },
    { icon: AlignLeft, label: 'Characters', value: result.stats.characters.toLocaleString() },
    { icon: Sigma, label: 'Sentences', value: result.stats.sentences.toLocaleString() },
    { icon: Rows3, label: 'Paragraphs', value: result.stats.paragraphs.toLocaleString() },
    {
      icon: FileSearch,
      label: 'Avg words / sentence',
      value: result.stats.avgWordsPerSentence.toFixed(1),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-panel p-8 flex flex-col"
    >
      <p className="section-label !text-[11px]">Text statistics</p>
      <div className="mt-6 space-y-2.5 flex-1">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex items-center justify-between rounded-xl bg-night-900/50 border border-white/[0.05] px-4 py-3 hover:border-white/[0.12] transition-colors"
          >
            <span className="flex items-center gap-2.5 text-sm text-slate-400">
              <s.icon size={14} className="text-slate-500" />
              {s.label}
            </span>
            <span className="font-mono text-sm font-semibold text-white">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-xl bg-night-900/50 border border-white/[0.05] px-4 py-3.5 text-xs text-slate-400 leading-relaxed">
        <p className="font-semibold text-slate-300">Ensemble configuration</p>
        <p className="mt-1 font-mono text-[11px] text-slate-500">
          {result.ensembleName} · metric: {result.primaryMetric}
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          Predicted class probability ({isAiText(result.classification)}):{' '}
          <span className="font-mono text-slate-300">{formatPct(result.confidence)}</span>
        </p>
      </div>
    </motion.div>
  );
}

function isAiText(classification: 'ai' | 'human'): string {
  return classification === 'ai' ? 'AI' : 'Human';
}

function SummaryCard({ result, isAI }: { result: AnalysisResult; isAI: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.26 }}
      className="glass-panel p-8"
    >
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="section-label !text-[11px]">Analysis summary</p>
        <p className="text-[11px] font-mono text-slate-600">
          ID: {result.id} · {new Date(result.createdAt).toLocaleString()}
        </p>
      </div>
      <p className="mt-5 text-[15px] text-slate-300 leading-relaxed">{result.summary}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.05] pt-5">
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium rounded-full px-3 py-1.5 border ${
            isAI
              ? 'text-violet-soft bg-violet/10 border-violet/25'
              : 'text-azure bg-azure/10 border-azure/25'
          }`}
        >
          {isAI ? <Bot size={13} /> : <User size={13} />}
          {isAI ? 'AI-generated' : 'Human-written'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium rounded-full px-3 py-1.5 border text-slate-300 bg-white/[0.04] border-white/10">
          Threshold {result.threshold.toFixed(5)}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium rounded-full px-3 py-1.5 border text-amber-300/90 bg-amber-400/[0.08] border-amber-400/20">
          <AlertTriangle size={12} />
          Estimate only — not proof of authorship
        </span>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-violet-soft hover:text-white transition-colors"
        >
          <RotateCcw size={13} />
          Analyze another text
        </button>
      </div>
    </motion.div>
  );
}
