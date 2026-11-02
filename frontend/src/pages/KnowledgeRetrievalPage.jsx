import React, { useState } from 'react';
import { 
  Database, 
  Play, 
  Loader2, 
  Code, 
  Table, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { api } from '../services/api';

export const KnowledgeRetrievalPage = () => {
  const sampleQueries = [
    {
      title: "All Facilities & Locations",
      query: `PREFIX : <http://contextai.org/ontology#>
SELECT ?name ?locName ?ambience ?rating WHERE {
    ?fac a ?type .
    ?fac :hasName ?name .
    ?fac :locatedIn ?loc .
    ?loc :hasName ?locName .
    OPTIONAL { ?fac :hasAmbientType ?amb . ?amb :hasName ?ambience . }
    OPTIONAL { ?fac :rating ?rating . }
} LIMIT 10`
    },
    {
      title: "Quiet Study Places with WiFi",
      query: `PREFIX : <http://contextai.org/ontology#>
SELECT ?name ?locName ?rating WHERE {
    ?fac :hasAmbientType :PrefQuiet .
    ?fac :hasWifi true .
    ?fac :hasName ?name .
    ?fac :locatedIn ?loc .
    ?loc :hasName ?locName .
    OPTIONAL { ?fac :rating ?rating . }
}`
    },
    {
      title: "Vegetarian Dining Options",
      query: `PREFIX : <http://contextai.org/ontology#>
SELECT ?facilityName ?locName ?cost WHERE {
    ?fac :servesCuisine :PrefVegetarian .
    ?fac :hasName ?facilityName .
    ?fac :locatedIn ?loc .
    ?loc :hasName ?locName .
    OPTIONAL { ?fac :hasCostLevel ?costObj . ?costObj :hasName ?cost . }
}`
    },
    {
      title: "Transitive Location Hierarchy",
      query: `PREFIX : <http://contextai.org/ontology#>
SELECT ?childName ?parentName WHERE {
    ?child :locatedIn ?parent .
    ?child :hasName ?childName .
    ?parent :hasName ?parentName .
}`
    }
  ];

  const [query, setQuery] = useState(sampleQueries[0].query);
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRunQuery = async () => {
    if (!query.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await api.executeSparql(query);
      setResults(res);
    } catch (err) {
      console.error('SPARQL execution error:', err);
      setError(err.response?.data?.detail || err.message || 'SPARQL Query Execution Failed');
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <Database className="h-5 w-5 text-indigo-400" />
          <h2 className="text-xl font-bold text-white">SPARQL Knowledge Retrieval Engine</h2>
        </div>
        <p className="text-xs text-slate-400">
          Execute real-time SPARQL 1.1 queries directly against the RDFLib ontology knowledge base.
        </p>
      </div>

      {/* Preset Queries Bar */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          Preset Contextual SPARQL Queries:
        </span>
        <div className="flex flex-wrap gap-2">
          {sampleQueries.map((sq, i) => (
            <button
              key={i}
              onClick={() => setQuery(sq.query)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 hover:text-white border border-slate-800 hover:border-indigo-500/40 transition-all"
            >
              {sq.title}
            </button>
          ))}
        </div>
      </div>

      {/* Query Editor Box */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
            <Code className="h-4 w-4 text-indigo-400" />
            <span>SPARQL Query Editor</span>
          </span>
          <button
            onClick={handleRunQuery}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5 transition-all"
          >
            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            <span>Execute SPARQL</span>
          </button>
        </div>

        <textarea
          rows={7}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-indigo-200 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Results View */}
      {results && (
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Table className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">SPARQL Query Results</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Returned {results.count} rows
            </span>
          </div>

          <div className="rounded-xl border border-slate-800 overflow-x-auto bg-slate-950/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800">
                <tr>
                  {results.vars?.map((v, i) => (
                    <th key={i} className="p-3 font-mono">?{v}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px] text-slate-200">
                {results.results?.length === 0 ? (
                  <tr>
                    <td colSpan={results.vars?.length || 1} className="p-4 text-center text-slate-500">
                      Query executed successfully with 0 matching rows.
                    </td>
                  </tr>
                ) : (
                  results.results?.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                      {results.vars?.map((v, vi) => (
                        <td key={vi} className="p-3 truncate max-w-xs">
                          {row[v] !== null && row[v] !== undefined ? String(row[v]) : '-'}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

