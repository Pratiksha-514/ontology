import React from 'react';
import { 
  Sparkles, 
  Home, 
  LayoutDashboard, 
  MessageSquareText, 
  BrainCircuit, 
  BookOpen, 
  Network, 
  Database, 
  Wrench, 
  History, 
  Settings,
  Activity
} from 'lucide-react';

export const AppNavigation = ({ currentView, onViewChange, onOpenPreferences, userProfile, healthStatus }) => {
  const navItems = [
    { id: 'landing', label: 'Landing Page', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'chatbot', label: 'AI Chatbot', icon: MessageSquareText },
    { id: 'analysis', label: 'Context Analysis', icon: BrainCircuit },
    { id: 'explorer', label: 'Ontology Explorer', icon: BookOpen },
    { id: 'graph', label: 'Knowledge Graph', icon: Network },
    { id: 'sparql', label: 'SPARQL Retrieval', icon: Database },
    { id: 'management', label: 'Ontology Manager', icon: Wrench },
    { id: 'history', label: 'Chat History', icon: History },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/90 backdrop-blur-md flex flex-col justify-between shrink-0 h-screen overflow-y-auto">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onViewChange('landing')}>
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-rose-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-base text-white tracking-tight">ContextAI</h1>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold font-mono">
                OWL 2
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Context-Aware AI Assistant</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="p-3 space-y-1 flex-1">
        <div className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          System Modules
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile & Status Card */}
      <div className="p-4 border-t border-slate-800/80 space-y-3 bg-slate-950/40">
        {/* Health Indicator */}
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>FastAPI Backend</span>
          </span>
          <span className="font-mono text-emerald-400 text-[10px] font-semibold">Online :8000</span>
        </div>

        {/* User Card */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="min-w-0 pr-1">
            <span className="text-xs font-bold text-white block truncate">
              {userProfile?.full_name || 'Pratiksha Mule'}
            </span>
            <span className="text-[10px] text-indigo-400 block truncate">
              {userProfile?.current_location || 'JSPM Campus'}
            </span>
          </div>

          <button
            onClick={onOpenPreferences}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all shrink-0"
            title="Edit Context Settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

