import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ClipboardPaste,
  Trash2,
  Loader2,
  AlertCircle,
  ScanSearch,
  FileText,
  Type,
  AlignLeft,
  Split,
  RefreshCw,
} from 'lucide-react';
import { useTextAnalysis } from '@/hooks/useTextAnalysis';
import ResultsDashboard from '@/components/workspace/ResultsDashboard';
import { MAX_ANALYSIS_CHARS, MIN_ANALYSIS_WORDS } from '@/services/analysisService';

export default function WorkspacePage() {
  const {
    text,
    setText,
    wordCount,
    charCount,
    status,
    error,
    result,
    healthStatus,
    healthInfo,
    checkHealth,
    clearText,
    pasteText,
    analyze,
    retry,
  } = useTextAnalysis();

  useEffect(() => {
    document.title = 'Detection Workspace — OriginX';
  }, []);

  const tooShort = wordCount > 0 && wordCount < MIN_ANALYSIS_WORDS;
  const tooLong = charCount > MAX_ANALYSIS_CHARS;
  const canAnalyze = wordCount >= MIN_ANALYSIS_WORDS && !tooLong && status !== 'loading';

  const statusMeta = {
    checking: { dot: 'bg-slate-400 animate-pulse', label: 'Checking backend…', cls: 'text-slate-400 border-white/10 bg-white/[0.03]' },
    online: {
      dot: 'bg-emerald-400',
      label: healthInfo ? `Backend online · threshold ${healthInfo.threshold.toFixed(5)}` : 'Backend online',
      cls: 'text-emerald-300 border-emerald-400/25 bg-emerald-400/[0.08]',
    },
    degraded: { dot: 'bg-amber-400', label: 'Backend degraded — models not ready', cls: 'text-amber-300 border-amber-400/25 bg-amber-400/[0.08]' },
    offline: { dot: 'bg-red-400', label: 'Backend offline (start FastAPI server)', cls: 'text-red-300 border-red-400/25 bg-red-400/[0.08]' },
  }[healthStatus];

  return (
    <div className="pt-28 pb-24 min-h-screen bg-hero-radial">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <p className="section-label">Detection Workspace</p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Analyze a passage
            </h1>
            <p className="mt-3 max-w-2xl text-slate-400 leading-relaxed">
              Paste or write text to run inference against the trained three-model TF-IDF + BGE ensemble.
              At least {MIN_ANALYSIS_WORDS} words are recommended for a reliable estimate.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void checkHealth()}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors self-start md:self-auto ${statusMeta.cls}`}
            title="Click to re-check backend readiness"
          >
            <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
            <span className="font-mono">{statusMeta.label}</span>
            <RefreshCw size={11} className={healthStatus === 'checking' ? 'animate-spin' : ''} />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-8 glass-panel overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06] bg-night-900/50">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <FileText size={15} className="text-violet-soft" />
              <span>Text input</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => void pasteText()}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 border border-white/10 hover:bg-white/[0.06] hover:text-white transition-colors"
              >
                <ClipboardPaste size={13} />
                Paste
              </button>
              <button
                onClick={clearText}
                disabled={!text && !result && !error}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 border border-white/10 hover:bg-white/[0.06] hover:text-white transition-colors disabled:opacity-40 disabled:pointer-events-none"
              >
                <Trash2 size={13} />
                Clear
              </button>
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Paste at least ${MIN_ANALYSIS_WORDS} words of text here to run the real ensemble detector…`}
            spellCheck={false}
            className="w-full h-72 resize-none bg-transparent px-5 py-5 text-[15px] leading-relaxed text-slate-200 placeholder:text-slate-600 outline-none"
          />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-5 py-4 border-t border-white/[0.06] bg-night-900/50">
            <div className="flex items-center gap-5 text-xs text-slate-500 font-mono">
              <span className="inline-flex items-center gap-1.5">
                <Type size={12} />
                {wordCount.toLocaleString()} words
              </span>
              <span className={`inline-flex items-center gap-1.5 ${tooLong ? 'text-red-400' : ''}`}>
                <AlignLeft size={12} />
                {charCount.toLocaleString()} / {MAX_ANALYSIS_CHARS.toLocaleString()} characters
              </span>
            </div>
            <button onClick={() => void analyze()} disabled={!canAnalyze} className="btn-primary !py-2.5 w-full sm:w-auto">
              {status === 'loading' ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  <ScanSearch size={16} />
                  Analyze Text
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
        </motion.div>

        {tooShort && status === 'idle' && !error && (
          <p className="mt-3 text-xs text-amber-300/80">
            {MIN_ANALYSIS_WORDS - wordCount} more {MIN_ANALYSIS_WORDS - wordCount === 1 ? 'word' : 'words'} needed
            before the analysis can run.
          </p>
        )}

        {tooLong && (
          <p className="mt-3 text-xs text-red-300/90">
            Input exceeds the {MAX_ANALYSIS_CHARS.toLocaleString()}-character limit. Please shorten the passage.
          </p>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-400/25 bg-red-400/[0.07] px-4 py-3.5"
            role="alert"
          >
            <div className="flex items-start gap-3">
              <AlertCircle size={17} className="text-red-400 mt-0.5 shrink-0" />
              <p className="text-sm text-red-200/90">{error.message}</p>
            </div>
            {error.retryable && (
              <button
                type="button"
                onClick={() => void retry()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-300/30 bg-red-400/10 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-400/20 transition-colors shrink-0"
              >
                <RefreshCw size={12} />
                Retry
              </button>
            )}
          </motion.div>
        )}

        {status === 'loading' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
            <AnalysisLoader />
          </motion.div>
        )}

        {result && status === 'success' && (
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <ResultsDashboard result={result} />
          </motion.div>
        )}

        {status === 'idle' && !result && (
          <div className="mt-12 text-center text-sm text-slate-600">
            Want to inspect the architecture first? Read about the{' '}
            <Link to="/methodology" className="text-violet-soft hover:text-white transition-colors">
              three-model methodology
            </Link>
            .
          </div>
        )}
      </div>
    </div>
  );
}

function AnalysisLoader() {
  return (
    <div className="glass-panel p-10 flex flex-col items-center text-center">
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-2 border-night-600" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet border-r-azure animate-spin" />
        <ScanSearch size={20} className="absolute inset-0 m-auto text-violet-soft" />
      </div>
      <p className="mt-6 font-semibold text-white">Running live ensemble inference…</p>
      <div className="mt-5 w-full max-w-sm space-y-2.5">
        {[
          'Extracting TF-IDF lexical features',
          'Computing BGE semantic embeddings on CPU',
          'Combining weighted model probabilities',
        ].map((step, i) => (
          <div key={step} className="flex items-center gap-3 text-left">
            <Split size={13} className="text-slate-600 shrink-0" />
            <motion.span
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.45 }}
              className="text-sm text-slate-400"
            >
              {step}
            </motion.span>
          </div>
        ))}
      </div>
    </div>
  );
}
