import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Cpu, 
  RefreshCw, 
  Database, 
  Search, 
  Loader2, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import { api } from '../services/api';

export const OntologyManagementPage = () => {
  const [triples, setTriples] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [reasoningResult, setReasoningResult] = useState(null);
  const [isReasoning, setIsReasoning] = useState(false);

  // New Triple Form
  const [newTriple, setNewTriple] = useState({
    subject: '',
    predicate: '',
    object: '',
    is_literal: false,
  });

  useEffect(() => {
    fetchTriples();
  }, [search]);

  const fetchTriples = async () => {
    setIsLoading(true);
    try {
      const res = await api.getTriples(search, 100, 0);
      setTriples(res.triples || []);
      setTotalCount(res.total || 0);
    } catch (err) {
      console.error('Failed to load triples:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTriple = async (e) => {
    e.preventDefault();
    if (!newTriple.subject || !newTriple.predicate || !newTriple.object) return;

    try {
      await api.createTriple(newTriple);
      setNewTriple({ subject: '', predicate: '', object: '', is_literal: false });
      fetchTriples();
    } catch (err) {
      console.error('Failed to add triple:', err);
    }
  };

  const handleDeleteTriple = async (t) => {
    try {
      await api.deleteTriple({
        subject: t.subject,
        predicate: t.predicate,
        object: t.object,
      });
      fetchTriples();
    } catch (err) {
      console.error('Failed to delete triple:', err);
    }
  };

  const handleTriggerReasoning = async () => {
    setIsReasoning(true);
    try {
      const res = await api.runReasoningClosure();
      setReasoningResult(res);
      fetchTriples();
    } catch (err) {
      console.error('Reasoning failed:', err);
    } finally {
      setIsReasoning(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Database className="h-5 w-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white">Ontology Knowledge Base Management</h2>
          </div>
          <p className="text-xs text-slate-400">
            Dynamically assert triples, delete facts, or trigger W3C OWL 2 RL deductive reasoning closure.
          </p>
        </div>

        {/* Reasoning Trigger Button */}
        <button
          onClick={handleTriggerReasoning}
          disabled={isReasoning}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-rose-600/20 flex items-center space-x-2 transition-all w-fit"
        >
          {isReasoning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Cpu className="h-4 w-4" />}
          <span>Execute OWL-RL Deduction</span>
        </button>
      </div>

      {/* Reasoning Results Alert */}
      {reasoningResult && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-rose-950/40 via-purple-950/20 to-slate-900 border border-rose-500/30 flex items-center justify-between text-xs animate-in fade-in">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-4 w-4 text-rose-400" />
            <span className="font-semibold text-white">
              OWL 2 RL Deductive Closure Executed: {reasoningResult.initial_triples} initial ➔ {reasoningResult.final_triples} final (+{reasoningResult.inferred_triples_count} entailed facts)
            </span>
          </div>
          <button
            onClick={() => setReasoningResult(null)}
            className="text-slate-400 hover:text-white text-[10px] bg-slate-800 px-2 py-1 rounded"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Assert New Triple Form */}
      <form onSubmit={handleAddTriple} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <Plus className="h-4 w-4 text-emerald-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Assert New RDF Knowledge Triple
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Subject (Entity)</label>
            <input
              type="text"
              placeholder="e.g. InnovationLab"
              value={newTriple.subject}
              onChange={(e) => setNewTriple({ ...newTriple, subject: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Predicate (Property)</label>
            <input
              type="text"
              placeholder="e.g. suitableFor"
              value={newTriple.predicate}
              onChange={(e) => setNewTriple({ ...newTriple, predicate: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Object (Target / Value)</label>
            <input
              type="text"
              placeholder="e.g. ActCoding"
              value={newTriple.object}
              onChange={(e) => setNewTriple({ ...newTriple, object: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={newTriple.is_literal}
              onChange={(e) => setNewTriple({ ...newTriple, is_literal: e.target.checked })}
              className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
            />
            <span>Object is a Literal value (e.g. String or Number)</span>
          </label>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/20 flex items-center space-x-1.5 transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Assert Triple</span>
          </button>
        </div>
      </form>

      {/* Triples Table View */}
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">Active Triples in Knowledge Base</h3>
            <span className="text-[11px] text-slate-400 font-mono">
              Total Triples: {totalCount} | Filtered: {triples.length}
            </span>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 w-full sm:w-72">
            <Search className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search triples..."
              className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-full"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 overflow-x-auto bg-slate-950/60">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Subject</th>
                <th className="p-3">Predicate</th>
                <th className="p-3">Object</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px] text-slate-300">
              {triples.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-slate-500">
                    No matching RDF triples found.
                  </td>
                </tr>
              ) : (
                triples.map((t, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                    <td className="p-3 text-indigo-400 truncate max-w-xs">{t.subject}</td>
                    <td className="p-3 text-slate-300 truncate max-w-xs">{t.predicate}</td>
                    <td className="p-3 text-emerald-400 truncate max-w-xs">{t.object}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteTriple(t)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                        title="Delete Triple"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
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

