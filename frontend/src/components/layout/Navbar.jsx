import React from 'react';
import { Sparkles, Compass, Network, Settings, BookOpen, Layers } from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab, onOpenPreferences, userProfile, healthStatus }) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-50">
      {/* Brand & Project Identity */}
      <div className="flex items-center space-x-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-rose-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-bold text-lg text-white tracking-tight">ContextAI</h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
              OWL 2 + Gemini
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            Ontology-Based Context Awareness Using Generative AI • Final Year CSE
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
        <button
          onClick={() => setActiveTab('split')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'split'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Dual Workspace</span>
        </button>

        <button
          onClick={() => setActiveTab('graph')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'graph'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Network className="h-3.5 w-3.5" />
          <span>Knowledge Graph</span>
        </button>

        <button
          onClick={() => setActiveTab('triples')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'triples'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Ontology Triples</span>
        </button>
      </div>

      {/* Profile & Context Indicator */}
      <div className="flex items-center space-x-3">
        <div className="hidden md:flex flex-col text-right">
          <span className="text-xs font-semibold text-slate-200">
            {userProfile?.full_name || 'Pratiksha Mule'}
          </span>
          <span className="text-[10px] text-emerald-400 flex items-center justify-end space-x-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Context Active: {userProfile?.current_location || 'Campus'}</span>
          </span>
        </div>

        <button
          onClick={onOpenPreferences}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700 flex items-center space-x-1"
          title="Context & Profile Settings"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};

