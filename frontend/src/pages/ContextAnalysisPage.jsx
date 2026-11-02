import React, { useState } from 'react';
import { 
  BrainCircuit, 
  Sparkles, 
  Send, 
  Loader2, 
  CheckCircle2, 
  MapPin, 
  Utensils, 
  Volume2, 
  DollarSign, 
  Activity, 
  Cpu, 
  ChevronRight,
  Database
} from 'lucide-react';
import { api } from '../services/api';

export const ContextAnalysisPage = ({ userProfile }) => {
  const [queryText, setQueryText] = useState('Recommend a quiet place to study nearby with pure veg snacks');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleAnalyze = async (e) => {
    e?.preventDefault();
    if (!queryText.trim() || isLoading) return;
    setIsLoading(true);

    try {
      const response = await api.sendChatMessage({
        message: queryText,
        user_id: userProfile?.id,
      });
      setAnalysisResult(response.context);
    } catch (err) {
      console.error('Context analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <BrainCircuit className="h-5 w-5 text-indigo-400" />
          <h2 className="text-xl font-bold text-white">NLP & Context Reasoning Analyzer</h2>
        </div>
        <p className="text-xs text-slate-400">
          Inspect the deterministic context extraction and semantic rule deductions performed by spaCy and OWL-RL.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleAnalyze} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
        <label className="text-xs font-semibold text-slate-300 block">
          Enter Natural Language Query to Analyze:
        </label>
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="e.g. 'I need a silent coding zone on campus with free wifi and vegetarian meals'..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={isLoading || !queryText.trim()}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition-all shrink-0"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>Analyze Context</span>
          </button>
        </div>
      </form>

      {/* Results View */}
      {analysisResult ? (
        <div className="space-y-6">
          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Pipeline Latency</span>
              <div className="text-2xl font-bold text-indigo-400 font-mono">
                {analysisResult.execution_time_ms} ms
              </div>
              <span className="text-[10px] text-slate-400">End-to-end NLP & inference</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Detected Intent</span>
              <div className="text-base font-bold text-emerald-400">
                {analysisResult.detected_intent}
              </div>
              <span className="text-[10px] text-slate-400">Classified semantic slot</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Inferred Triples Count</span>
              <div className="text-2xl font-bold text-rose-400 font-mono">
                {analysisResult.inferred_triples?.length || 0}
              </div>
              <span className="text-[10px] text-slate-400">Deductive entailments</span>
            </div>
          </div>

          {/* Grid: Extracted Entities & Inferred Triples */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Extracted Entities */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Extracted Entities & Context Tokens (spaCy)</span>
              </h3>

              <div className="space-y-2">
                {analysisResult.extracted_entities?.map((ent, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <span className="font-bold text-white">{ent.text}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        Category: {ent.category}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-semibold border border-indigo-500/30">
                      {ent.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Inferred Entailments */}
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>OWL-RL Deductive Closure Triples</span>
              </h3>

              <div className="space-y-2 max-h-80 overflow-y-auto font-mono text-xs">
                {analysisResult.inferred_triples?.map((t, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-950/70 border border-rose-950/60 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <span className="text-emerald-400">{t.subject}</span>
                      <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
                      <span className="text-rose-300 font-semibold">{t.predicate}</span>
                      <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
                      <span className="text-blue-400">{t.object}</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 ml-2 shrink-0">
                      Entailment
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Matched Facilities Grounding */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Grounded Facility Recommendations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {analysisResult.matched_facilities?.map((f, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{f.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold font-mono">
                      Score: {f.context_score}/100
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px]">{f.description}</p>
                  <div className="pt-2 border-t border-slate-800 text-[10px] space-y-1">
                    {f.reasons?.map((r, ri) => (
                      <div key={ri} className="text-slate-300 flex items-center space-x-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
          <BrainCircuit className="h-10 w-10 text-indigo-400/50 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Analysis Executed Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click "Analyze Context" above to inspect the step-by-step extraction and reasoning flow for any sentence.
          </p>
        </div>
      )}
    </div>
  );
};

