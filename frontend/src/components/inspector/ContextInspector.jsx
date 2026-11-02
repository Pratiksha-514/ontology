import React, { useState } from 'react';
import { Search, Database, Cpu, CheckCircle2, ChevronRight, BookOpen, Sparkles } from 'lucide-react';

export const ContextInspector = ({ triples, lastContext, onSearchTriples }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    onSearchTriples(e.target.value);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <BookOpen className="h-4 w-4 text-indigo-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Ontology Knowledge & Context Reasoning Audit
          </h3>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          RDFLib Triple Store ({triples.length} loaded)
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Active Context Deduction Card */}
        {lastContext && (
          <div className="p-4 rounded-xl bg-slate-950/70 border border-indigo-900/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 flex items-center space-x-1.5 uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 text-rose-400" />
                <span>Last Query Deduction Trace</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-900/40 text-indigo-300 font-mono">
                {lastContext.execution_time_ms} ms
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Intent Detected</span>
                <span className="font-semibold text-slate-200">{lastContext.detected_intent}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">User Location</span>
                <span className="font-semibold text-slate-200">{lastContext.user_profile?.current_location}</span>
              </div>
            </div>

            {/* Inferred Triples from OWL-RL */}
            {lastContext.inferred_triples?.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                  Deductive Inferences Derived:
                </span>
                <div className="space-y-1 max-h-40 overflow-y-auto font-mono text-[11px]">
                  {lastContext.inferred_triples.map((t, i) => (
                    <div key={i} className="p-1.5 rounded bg-slate-900 border border-rose-950/60 flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 truncate">
                        <span className="text-emerald-400">{t.subject}</span>
                        <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
                        <span className="text-rose-300 font-semibold">{t.predicate}</span>
                        <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />
                        <span className="text-blue-400">{t.object}</span>
                      </div>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 ml-2 shrink-0">
                        INFERRED
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Search Triples Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">
              Raw Ontology Triples (Subject - Predicate - Object)
            </span>
            <span className="text-[11px] text-slate-500">Filtered: {triples.length}</span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950/80 rounded-xl px-3 py-1.5 border border-slate-800">
            <Search className="h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Search triples by subject, predicate, or object..."
              className="bg-transparent flex-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Triples Table */}
        <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950/40">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-2.5">Subject</th>
                <th className="p-2.5">Predicate</th>
                <th className="p-2.5">Object</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px] text-slate-300">
              {triples.length === 0 ? (
                <tr>
                  <td colSpan="3" className="p-4 text-center text-slate-500">
                    No matching RDF triples found.
                  </td>
                </tr>
              ) : (
                triples.map((t, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                    <td className="p-2.5 text-indigo-400 font-medium truncate max-w-[140px]">{t.subject}</td>
                    <td className="p-2.5 text-slate-300 truncate max-w-[140px]">{t.predicate}</td>
                    <td className="p-2.5 text-emerald-400 truncate max-w-[160px]">{t.object}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

