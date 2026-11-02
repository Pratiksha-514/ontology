import React from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  BrainCircuit, 
  Network, 
  ShieldCheck, 
  Zap, 
  Cpu, 
  Compass, 
  ArrowRight, 
  Database, 
  Layers,
  CheckCircle2
} from 'lucide-react';

export const LandingPage = ({ onNavigate }) => {
  const features = [
    {
      icon: <BrainCircuit className="h-6 w-6 text-indigo-400" />,
      title: "Neuro-Symbolic Architecture",
      desc: "Combines explicit symbolic OWL 2 ontology reasoning with neural Google Gemini Generative AI to eradicate hallucination."
    },
    {
      icon: <Network className="h-6 w-6 text-rose-400" />,
      title: "OWL-RL Deductive Reasoning",
      desc: "Applies rule-based closure to deduce implicit spatial proximity, dietary suitability, and ambient context."
    },
    {
      icon: <Layers className="h-6 w-6 text-emerald-400" />,
      title: "Interactive React Flow Graph",
      desc: "Visualizes the semantic knowledge graph dynamically, highlighting the exact reasoning path for every response."
    },
    {
      icon: <Database className="h-6 w-6 text-amber-400" />,
      title: "SPARQL Knowledge Retrieval",
      desc: "Executes optimized SPARQL queries over RDFLib triple stores for deterministic, verifiable context injection."
    }
  ];

  const steps = [
    { num: "01", title: "User Query & Profile", desc: "User inputs prompt; system loads spatiotemporal and dietary profile." },
    { num: "02", title: "spaCy Context Extraction", desc: "NLP pipeline extracts entities, intentions, and ambient constraints." },
    { num: "03", title: "OWL-RL Semantic Closure", desc: "Reasoning engine deduces implicit facts (transitive locations, compatibility)." },
    { num: "04", title: "Gemini Grounded Response", desc: "LLM synthesizes natural language response grounded in verified facts." }
  ];

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden py-16 px-6 lg:px-12 max-w-7xl mx-auto">
        {/* Ambient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-600/20 to-rose-600/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 text-center space-y-6 max-w-4xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-4 w-4" />
            <span>Final Year B.Tech Project • JSPM University Pune</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            Ontology-Based <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400 bg-clip-text text-transparent">Context Awareness</span> Using Generative AI
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            <strong className="text-white">ContextAI</strong> bridges semantic web ontologies (OWL 2, RDFLib, OWL-RL) with Google Gemini to deliver provably grounded, contextually intelligent responses with full reasoning explainability.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigate('chatbot')}
              className="px-6 py-3.5 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/30 flex items-center space-x-2 group"
            >
              <span>Launch ContextAI Assistant</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onNavigate('graph')}
              className="px-6 py-3.5 rounded-xl font-semibold text-sm text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-all flex items-center space-x-2"
            >
              <Network className="h-4 w-4 text-indigo-400" />
              <span>Explore Knowledge Graph</span>
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-20">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all backdrop-blur-sm space-y-3 shadow-lg"
            >
              <div className="p-3 rounded-xl bg-slate-800/80 w-fit">{f.icon}</div>
              <h3 className="font-bold text-white text-base">{f.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Pipeline Section */}
        <div className="mt-20 p-8 rounded-3xl bg-slate-900/40 border border-slate-800 backdrop-blur-md">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl font-bold text-white">4-Stage Context Grounding Pipeline</h2>
            <p className="text-xs text-slate-400">
              Deterministic neuro-symbolic workflow resolving user queries through semantic inference.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s, i) => (
              <div key={i} className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/70 space-y-2 relative">
                <span className="text-2xl font-black text-indigo-500/40">{s.num}</span>
                <h4 className="font-bold text-white text-sm">{s.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* System Tech Stack Bar */}
        <div className="mt-16 text-center text-xs text-slate-500 flex flex-wrap items-center justify-center gap-6">
          <span>React 18 + Vite</span>
          <span>•</span>
          <span>FastAPI + Python 3.13</span>
          <span>•</span>
          <span>OWL 2 + RDFLib 7</span>
          <span>•</span>
          <span>OWL-RL Deductive Closure</span>
          <span>•</span>
          <span>Google Gemini API</span>
          <span>•</span>
          <span>React Flow v12</span>
          <span>•</span>
          <span>SQLite + SQLAlchemy</span>
        </div>
      </div>
    </div>
  );
};

