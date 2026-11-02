import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Search, 
  Tag, 
  ArrowRight, 
  BookOpen, 
  RefreshCw, 
  FileCode,
  Info
} from 'lucide-react';
import { api } from '../services/api';

export const OntologyExplorerPage = () => {
  const [activeTab, setActiveTab] = useState('classes'); // 'classes' | 'properties'
  const [classes, setClasses] = useState([]);
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchSchema();
  }, []);

  const fetchSchema = async () => {
    setIsLoading(true);
    try {
      const [clsRes, propRes] = await Promise.all([
        api.getOntologyClasses().catch(() => ({ classes: [] })),
        api.getOntologyProperties().catch(() => ({ properties: [] })),
      ]);
      setClasses(clsRes.classes || []);
      setProperties(propRes.properties || []);
    } catch (err) {
      console.error('Failed to load ontology schema:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredClasses = classes.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.comment && c.comment.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredProperties = properties.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.domain && p.domain.toLowerCase().includes(search.toLowerCase())) ||
    (p.range && p.range.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-5 w-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white">OWL 2 Ontology Explorer</h2>
          </div>
          <p className="text-xs text-slate-400">
            Browse the formal semantic taxonomy, concepts, object properties, and data properties.
          </p>
        </div>

        <button
          onClick={fetchSchema}
          disabled={isLoading}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all flex items-center space-x-1.5 text-xs w-fit"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Reload Schema</span>
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
        {/* Tab Toggle */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('classes')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'classes'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            OWL Classes ({classes.length})
          </button>
          <button
            onClick={() => setActiveTab('properties')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'properties'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Properties ({properties.length})
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 w-full sm:w-72">
          <Search className="h-3.5 w-3.5 text-slate-500 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activeTab}...`}
            className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-full"
          />
        </div>
      </div>

      {/* Content Grid */}
      {activeTab === 'classes' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClasses.map((cls, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 transition-all space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{cls.name}</span>
                {cls.parent && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                    subClassOf: {cls.parent}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2">
                {cls.comment || 'Formal ontological concept in ContextAI knowledge base.'}
              </p>
              <div className="text-[10px] text-slate-500 font-mono truncate pt-1 border-t border-slate-800/60">
                URI: {cls.uri}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProperties.map((prop, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-purple-500/40 transition-all space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{prop.name}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                  prop.type.includes('Object') ? 'bg-indigo-500/20 text-indigo-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {prop.type}
                </span>
              </div>

              <div className="space-y-1 pt-1 text-[11px]">
                <div className="flex items-center space-x-1 text-slate-300">
                  <span className="text-slate-500 font-semibold">Domain:</span>
                  <span className="font-mono text-indigo-300">{prop.domain || 'owl:Thing'}</span>
                </div>
                <div className="flex items-center space-x-1 text-slate-300">
                  <span className="text-slate-500 font-semibold">Range:</span>
                  <span className="font-mono text-emerald-300">{prop.range || 'owl:Thing'}</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 font-mono truncate pt-1 border-t border-slate-800/60">
                URI: {prop.uri}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

