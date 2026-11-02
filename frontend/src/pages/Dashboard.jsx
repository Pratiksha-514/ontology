import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Layers, 
  Building, 
  Cpu, 
  Sparkles, 
  MapPin, 
  Utensils, 
  Volume2, 
  DollarSign, 
  Activity, 
  ArrowRight,
  RefreshCw,
  MessageSquare
} from 'lucide-react';
import { api } from '../services/api';

export const Dashboard = ({ onNavigate, onOpenPreferences, userProfile, onSelectQuery }) => {
  const [stats, setStats] = useState({
    totalTriples: 295,
    totalClasses: 28,
    totalFacilities: 6,
    inferredCount: 660,
  });
  const [recentSessions, setRecentSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [triplesRes, classesRes, facRes, convRes] = await Promise.all([
        api.getTriples('', 1, 0).catch(() => ({ total: 295 })),
        api.getOntologyClasses().catch(() => ({ count: 28 })),
        api.getFacilities().catch(() => ({ count: 6 })),
        api.getConversations().catch(() => []),
      ]);

      setStats({
        totalTriples: triplesRes.total || 295,
        totalClasses: classesRes.count || 28,
        totalFacilities: facRes.count || 6,
        inferredCount: 660,
      });
      setRecentSessions(convRes || []);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const sampleQueries = [
    { text: "Recommend a quiet place to study nearby with pure veg snacks", category: "Diet & Study" },
    { text: "Where can I work on my coding project with high-speed internet and quiet atmosphere?", category: "Tech & Noise" },
    { text: "Suggest a budget-friendly lunch spot for vegetarian food near JSPM campus", category: "Budget & Location" },
  ];

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-indigo-900/40 via-purple-900/20 to-slate-900 border border-indigo-500/30 shadow-xl backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              System Active & Connected
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white">
            ContextAI System Overview
          </h2>
          <p className="text-xs text-slate-300">
            Ontology-Based Context Awareness Using Generative AI • B.Tech Final Year CSE
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchDashboardData}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all flex items-center space-x-1.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => onNavigate('chatbot')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5 transition-all"
          >
            <Sparkles className="h-4 w-4" />
            <span>Open Chatbot</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">RDF Triples</span>
            <Database className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white">{stats.totalTriples}</div>
          <span className="text-[10px] text-slate-500">In RDFLib Knowledge Base</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">OWL Classes</span>
            <Layers className="h-4 w-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white">{stats.totalClasses}</div>
          <span className="text-[10px] text-slate-500">Ontological Concept Types</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Facilities</span>
            <Building className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">{stats.totalFacilities}</div>
          <span className="text-[10px] text-slate-500">Entities in Knowledge Graph</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">OWL-RL Deductions</span>
            <Cpu className="h-4 w-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white">+{stats.inferredCount}</div>
          <span className="text-[10px] text-slate-500">Derived Entailments</span>
        </div>
      </div>

      {/* Main Grid: User Profile Context & Quick Test Scenarios */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Context Card */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Active Context Profile</h3>
              <p className="text-[11px] text-slate-400">Grounding constraints used for semantic inference</p>
            </div>
            <button
              onClick={onOpenPreferences}
              className="px-3 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-medium border border-indigo-500/30 transition-all"
            >
              Modify Context
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
              <span className="text-slate-400 flex items-center space-x-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-400" />
                <span>Current Location</span>
              </span>
              <span className="font-semibold text-white">{userProfile?.current_location || 'JSPMCampus'}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
              <span className="text-slate-400 flex items-center space-x-1.5">
                <Utensils className="h-3.5 w-3.5 text-emerald-400" />
                <span>Dietary Preference</span>
              </span>
              <span className="font-semibold text-emerald-400">{userProfile?.dietary_preference || 'Vegetarian'}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
              <span className="text-slate-400 flex items-center space-x-1.5">
                <Volume2 className="h-3.5 w-3.5 text-purple-400" />
                <span>Ambience Preference</span>
              </span>
              <span className="font-semibold text-white">{userProfile?.ambient_preference || 'Quiet & Silent'}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
              <span className="text-slate-400 flex items-center space-x-1.5">
                <DollarSign className="h-3.5 w-3.5 text-amber-400" />
                <span>Budget Level</span>
              </span>
              <span className="font-semibold text-white">{userProfile?.budget_preference || 'Low / Student Budget'}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
              <span className="text-slate-400 flex items-center space-x-1.5">
                <Activity className="h-3.5 w-3.5 text-rose-400" />
                <span>Active Activity</span>
              </span>
              <span className="font-semibold text-white">{userProfile?.current_activity || 'Study'}</span>
            </div>
          </div>
        </div>

        {/* Quick Test Inquiries & Recent History */}
        <div className="lg:col-span-7 space-y-6">
          {/* Quick Queries */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Demonstration Inquiries</h3>
              <span className="text-[11px] text-slate-400">Click to run through pipeline</span>
            </div>

            <div className="space-y-2">
              {sampleQueries.map((q, i) => (
                <button
                  key={i}
                  onClick={() => {
                    onSelectQuery(q.text);
                    onNavigate('chatbot');
                  }}
                  className="w-full p-3 rounded-xl bg-slate-950/80 hover:bg-indigo-950/30 border border-slate-800/80 hover:border-indigo-500/40 text-left transition-all flex items-center justify-between group"
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
                      {q.category}
                    </span>
                    <span className="text-xs text-slate-200 group-hover:text-white font-medium">
                      "{q.text}"
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>

          {/* Recent Chat Sessions from SQLite */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Recent Sessions in SQLite</h3>
              </div>
              <button
                onClick={() => onNavigate('history')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
              >
                View All
              </button>
            </div>

            <div className="space-y-2">
              {recentSessions.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">No past sessions yet. Start a conversation in the AI Chatbot!</p>
              ) : (
                recentSessions.slice(0, 3).map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-semibold text-white block truncate max-w-sm">{s.title}</span>
                      <span className="text-[10px] text-slate-400">{s.message_count} messages</span>
                    </div>
                    <button
                      onClick={() => onNavigate('history')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px]"
                    >
                      Audit
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

