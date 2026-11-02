import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, User, Sparkles, ChevronDown, ChevronUp, Cpu, Network, Check } from 'lucide-react';
import { ContextPill } from './ContextPill';

export const MessageItem = ({ message, onInspectContext }) => {
  const isAssistant = message.sender === 'assistant';
  const [showInferenceDetails, setShowInferenceDetails] = useState(false);

  return (
    <div
      className={`flex space-x-3 p-4 rounded-2xl transition-all ${
        isAssistant
          ? 'bg-slate-900/80 border border-slate-800 shadow-sm'
          : 'bg-indigo-950/20 border border-indigo-900/30'
      }`}
    >
      {/* Avatar */}
      <div
        className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
          isAssistant
            ? 'bg-gradient-to-tr from-indigo-600 to-rose-500 text-white shadow-indigo-500/20'
            : 'bg-slate-800 text-slate-300 border border-slate-700'
        }`}
      >
        {isAssistant ? <Sparkles className="h-5 w-5" /> : <User className="h-5 w-5" />}
      </div>

      {/* Message Body */}
      <div className="flex-1 space-y-3 overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">
            {isAssistant ? 'ContextAI Assistant' : 'You (Student)'}
          </span>
          {message.context?.execution_time_ms && (
            <span className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
              <Cpu className="h-3 w-3 text-indigo-400" />
              <span>{message.context.execution_time_ms} ms</span>
            </span>
          )}
        </div>

        {/* Content Rendered via Markdown */}
        <div className="prose prose-invert prose-sm max-w-none text-slate-200 leading-relaxed space-y-2">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>

        {/* Extracted Context Pills */}
        {message.context?.extracted_entities?.length > 0 && (
          <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
              Context Detected:
            </span>
            {message.context.extracted_entities.map((ent, idx) => (
              <ContextPill
                key={idx}
                category={ent.category}
                label={ent.label}
                text={ent.text}
              />
            ))}
          </div>
        )}

        {/* Deductive Reasoning Toggle */}
        {message.context?.inferred_triples?.length > 0 && (
          <div className="pt-1">
            <button
              onClick={() => setShowInferenceDetails(!showInferenceDetails)}
              className="text-[11px] font-medium text-rose-400 hover:text-rose-300 flex items-center space-x-1 transition-colors"
            >
              <Network className="h-3 w-3" />
              <span>
                {showInferenceDetails ? 'Hide' : 'Show'} Deductive Inferences (
                {message.context.inferred_triples.length} Triples Inferred)
              </span>
              {showInferenceDetails ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>

            {showInferenceDetails && (
              <div className="mt-2 p-3 bg-slate-950/80 rounded-xl border border-rose-950/60 font-mono text-[11px] text-slate-300 space-y-1.5">
                <div className="text-[10px] text-rose-400 uppercase font-bold tracking-wider mb-1">
                  OWL-RL Deductive Closure:
                </div>
                {message.context.inferred_triples.map((t, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-slate-300">
                    <span className="text-emerald-400">({t.subject})</span>
                    <span className="text-slate-500">→</span>
                    <span className="text-rose-300 font-semibold">{t.predicate}</span>
                    <span className="text-slate-500">→</span>
                    <span className="text-blue-400">({t.object})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

