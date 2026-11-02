import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  MessageSquare, 
  Trash2, 
  Clock, 
  Cpu, 
  ChevronRight, 
  Loader2, 
  Sparkles, 
  RefreshCw,
  Eye
} from 'lucide-react';
import { api } from '../services/api';

export const ChatHistoryPage = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    setIsLoading(true);
    try {
      const convs = await api.getConversations();
      setConversations(convs || []);
      if (convs?.length > 0 && !selectedConv) {
        loadConversationDetails(convs[0].id);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadConversationDetails = async (id) => {
    try {
      const details = await api.getConversationDetails(id);
      setSelectedConv(details);
    } catch (err) {
      console.error('Failed to load conversation details:', err);
    }
  };

  const handleDeleteConversation = async (id, e) => {
    e.stopPropagation();
    setIsDeleting(true);
    try {
      await api.deleteConversation(id);
      if (selectedConv?.conversation_id === id) {
        setSelectedConv(null);
      }
      fetchConversations();
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="h-full overflow-hidden p-6 max-w-7xl mx-auto flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white">Conversation History & Audit Logs</h2>
          </div>
          <p className="text-xs text-slate-400">
            Persistent chat sessions and contextual explainability snapshots stored in SQLite.
          </p>
        </div>

        <button
          onClick={fetchConversations}
          disabled={isLoading}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all flex items-center space-x-1.5 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Dual Pane View */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 overflow-hidden">
        {/* Left Pane: Session List */}
        <div className="md:col-span-4 rounded-2xl bg-slate-900/60 border border-slate-800 p-3 overflow-y-auto space-y-2">
          {conversations.length === 0 ? (
            <p className="text-xs text-slate-500 p-4 text-center">No past conversations found.</p>
          ) : (
            conversations.map((c) => (
              <div
                key={c.id}
                onClick={() => loadConversationDetails(c.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                  selectedConv?.conversation_id === c.id
                    ? 'bg-indigo-950/40 border-indigo-500/60 shadow-md'
                    : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1 pr-2">
                  <h4 className="text-xs font-bold text-white truncate">{c.title}</h4>
                  <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                    <span>{new Date(c.created_at).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{c.message_count} messages</span>
                  </div>
                </div>

                <button
                  onClick={(e) => handleDeleteConversation(c.id, e)}
                  disabled={isDeleting}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-all"
                  title="Delete Session"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Right Pane: Thread & Snapshot Details */}
        <div className="md:col-span-8 rounded-2xl bg-slate-900/60 border border-slate-800 p-4 overflow-y-auto space-y-4">
          {selectedConv ? (
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">{selectedConv.title}</h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Session ID: #{selectedConv.conversation_id} • Created: {new Date(selectedConv.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Messages Thread */}
              <div className="space-y-4">
                {selectedConv.messages?.map((m) => {
                  const isUser = m.sender === 'user';
                  const snap = m.context_snapshot;

                  return (
                    <div
                      key={m.id}
                      className={`p-4 rounded-xl space-y-3 ${
                        isUser
                          ? 'bg-indigo-950/30 border border-indigo-900/40'
                          : 'bg-slate-950/80 border border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                        <span>{isUser ? 'User Prompt' : 'ContextAI Grounded Response'}</span>
                        <span className="text-[10px] font-mono">{new Date(m.created_at).toLocaleTimeString()}</span>
                      </div>

                      <div className="prose prose-invert prose-sm text-slate-200 text-xs">
                        <ReactMarkdown>{m.content}</ReactMarkdown>
                      </div>

                      {/* Snapshot Audit View */}
                      {snap && (
                        <div className="pt-2 border-t border-slate-800/80 space-y-2 text-[11px]">
                          <div className="flex items-center justify-between text-indigo-400 font-bold uppercase text-[10px]">
                            <span>Ontology Grounding Audit Snapshot</span>
                            <span className="font-mono text-slate-400">{snap.execution_time_ms} ms</span>
                          </div>

                          {/* Inferred Triples from DB */}
                          {snap.inferred_triples?.length > 0 && (
                            <div className="p-2.5 rounded-lg bg-slate-900 border border-rose-950/60 font-mono text-[10px] space-y-1">
                              <span className="text-rose-400 font-semibold block">OWL-RL Deductions:</span>
                              {snap.inferred_triples.slice(0, 4).map((t, ti) => (
                                <div key={ti} className="truncate text-slate-300">
                                  • {t.subject} → <span className="text-rose-300">{t.predicate}</span> → {t.object}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs space-y-2">
              <MessageSquare className="h-8 w-8 text-slate-600" />
              <span>Select a conversation on the left to review its transcript and audit log.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

