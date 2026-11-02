import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2, RefreshCw, Compass } from 'lucide-react';
import { MessageItem } from './MessageItem';

export const ChatInterface = ({
  messages,
  onSendMessage,
  isLoading,
  onSelectGraphNode,
  userProfile
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const sampleQueries = [
    "Recommend a quiet place to study nearby with pure veg snacks",
    "Where can I work on my coding project with high-speed internet and silent atmosphere?",
    "Suggest a budget-friendly lunch spot for vegetarian food near JSPM campus",
    "Find a lively meeting spot on campus for group discussion"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleSampleClick = (query) => {
    if (isLoading) return;
    onSendMessage(query);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm">
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Contextual Conversation Pipeline
          </span>
        </div>
        <span className="text-[11px] text-slate-400 font-mono">
          Ontology: OWL 2 • Reasoner: OWL-RL
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
              <Compass className="h-7 w-7" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="font-semibold text-white text-base">
                Intelligent Context-Aware AI Assistant
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                ContextAI extracts your situation (Diet: <span className="text-emerald-400">{userProfile?.dietary_preference || 'Vegetarian'}</span>,
                Location: <span className="text-blue-400">{userProfile?.current_location || 'Campus'}</span>,
                Ambience: <span className="text-purple-400">{userProfile?.ambient_preference || 'Quiet'}</span>),
                reasons over the ontology, and synthesizes grounded answers with Gemini.
              </p>
            </div>

            {/* Quick Prompts */}
            <div className="w-full max-w-lg pt-4 space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Try a context test query:
              </span>
              <div className="grid grid-cols-1 gap-2 text-left">
                {sampleQueries.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSampleClick(q)}
                    className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs text-slate-300 hover:text-white border border-slate-700/60 hover:border-indigo-500/50 transition-all flex items-center space-x-2 text-left"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">{q}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <MessageItem key={index} message={msg} />
          ))
        )}

        {isLoading && (
          <div className="flex space-x-3 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 items-center">
            <div className="h-9 w-9 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-indigo-300">
                Running 7-Stage Context Pipeline...
              </span>
              <p className="text-[11px] text-slate-400">
                Parsing spaCy entities ➔ Querying RDFLib ➔ Deductive OWL-RL reasoning ➔ Synthesizing Gemini response...
              </p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-900/90 border-t border-slate-800">
        <div className="flex items-center space-x-2 bg-slate-950/80 rounded-xl p-1.5 border border-slate-700 focus-within:border-indigo-500 transition-all shadow-inner">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything (e.g., 'Suggest a quiet study café near me with vegetarian meals')..."
            className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white transition-all shadow-md shrink-0 flex items-center justify-center"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </form>
    </div>
  );
};

