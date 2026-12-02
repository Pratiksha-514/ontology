import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Send, 
  Loader2, 
  MapPin, 
  Utensils, 
  Volume2, 
  DollarSign, 
  Activity, 
  Settings, 
  Trash2, 
  ChevronRight, 
  Mic, 
  MicOff,
  LogOut
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { VisualizerPanel } from './components/graph/VisualizerPanel';
import { UserPreferencesModal } from './components/profile/UserPreferencesModal';
import { ContextPill } from './components/chat/ContextPill';
import { api } from './services/api';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

export default function App() {
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = localStorage.getItem('contextai_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authView, setAuthView] = useState('login');
  const [messages, setMessages] = useState([]);
  const [inputQuery, setInputQuery] = useState('');
  const [graphData, setGraphData] = useState({ nodes: [], edges: [], stats: {} });
  const [userProfile, setUserProfile] = useState(null);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeConvId, setActiveConvId] = useState(null);

  // Speech Recognition (Mic) State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (authUser) {
      loadData();
      initSpeechRecognition();
    }
  }, [authUser]);

  const handleAuthSuccess = (userData) => {
    localStorage.setItem('contextai_user', JSON.stringify(userData));
    setAuthUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('contextai_user');
    setAuthUser(null);
    setAuthView('login');
  };

  if (!authUser) {
    if (authView === 'register') {
      return (
        <RegisterPage
          onRegisterSuccess={handleAuthSuccess}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    }
    return (
      <LoginPage
        onLoginSuccess={handleAuthSuccess}
        onSwitchToRegister={() => setAuthView('register')}
      />
    );
  }

  const initSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const spokenText = event.results[0][0].transcript;
        setInputQuery(spokenText);
        setIsListening(false);
        handleSendMessage(spokenText);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  };

  const toggleMic = () => {
    if (!recognitionRef.current) {
      alert('Voice input is supported in Google Chrome and Microsoft Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  const loadData = async () => {
    try {
      const [profileRes, graphRes] = await Promise.all([
        api.getUserProfile().catch(() => null),
        api.getKnowledgeGraph().catch(() => ({ nodes: [], edges: [], stats: {} })),
      ]);

      if (profileRes) setUserProfile(profileRes);
      if (graphRes) setGraphData(graphRes);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputQuery;
    if (!text.trim() || isLoading) return;

    setIsLoading(true);
    setInputQuery('');

    const userMsg = {
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const response = await api.sendChatMessage({
        message: text,
        conversation_id: activeConvId,
        user_id: userProfile?.id,
      });

      setActiveConvId(response.conversation_id);

      const assistantMsg = {
        sender: 'assistant',
        content: response.reply,
        context: response.context,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (response.graph) {
        setGraphData(response.graph);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          content: '⚠️ Unable to connect to ContextAI backend on port 8000.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (formData) => {
    try {
      const updated = await api.updateUserProfile(formData);
      setUserProfile(updated);
      const graphRes = await api.getKnowledgeGraph();
      if (graphRes) setGraphData(graphRes);
    } catch (err) {
      console.error('Failed to update context:', err);
    }
  };

  const quickScenarios = [
    "Where is the best gym near me for workout?",
    "Explain how this context-aware ontology system works",
    "Recommend a quiet place to study nearby with pure veg snacks",
    "Where can I work on my coding project with fast internet?",
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-100 text-slate-800 font-['Inter'] overflow-hidden selection:bg-indigo-600 selection:text-white">
      {/* Bright, Crisp Header */}
      <header className="h-16 px-6 border-b border-slate-200 bg-white/95 backdrop-blur-md flex items-center justify-between shrink-0 z-20 shadow-xs">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-rose-500 flex items-center justify-center shadow-md shadow-indigo-600/20 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-extrabold text-lg text-slate-900 tracking-tight">ContextAI</h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold font-mono">
                OWL 2 + Gemini
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
              Ontology-Based Context Awareness Using Generative AI
            </p>
          </div>
        </div>

        {/* Current Active Context Display */}
        <div className="flex items-center space-x-3">
          <div className="hidden md:flex items-center space-x-2 text-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
              Active Context:
            </span>
            <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-semibold flex items-center space-x-1.5 shadow-2xs">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              <span>{userProfile?.current_location || 'JSPMCampus'}</span>
            </span>
            <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold flex items-center space-x-1.5 shadow-2xs">
              <Utensils className="h-3.5 w-3.5 text-emerald-600" />
              <span>{userProfile?.dietary_preference === 'PrefVegetarian' ? 'Vegetarian' : 'Pure Veg'}</span>
            </span>
            <span className="px-3 py-1 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 font-semibold flex items-center space-x-1.5 shadow-2xs">
              <Volume2 className="h-3.5 w-3.5 text-purple-600" />
              <span>Quiet Zone</span>
            </span>
          </div>

          {/* Action Button: Change My Context */}
          <button
            onClick={() => setIsPreferencesOpen(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center space-x-1.5 transition-all"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Change My Context</span>
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            title="Logout"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 hover:border-red-200 text-xs font-bold flex items-center space-x-1.5 transition-all"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Single Dashboard: Chat on Left, Knowledge Graph on Right */}
      <div className="flex-1 overflow-hidden p-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
          {/* Left Column: Easy Chat Interface */}
          <div className="lg:col-span-5 h-full flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Chat Title Bar */}
            <div className="p-3.5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  AI Context Chatbot
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] text-slate-500 font-medium">
                  Student: <strong className="text-slate-800">{userProfile?.full_name || 'Pratiksha Mule'}</strong>
                </span>
                {messages.length > 0 && (
                  <button
                    onClick={() => setMessages([])}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Clear Conversation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="h-14 w-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-xs">
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <div className="space-y-1.5 max-w-sm">
                    <h3 className="font-extrabold text-slate-900 text-base">
                      How can I help you today?
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      I know your context: location in <strong className="text-blue-600">{userProfile?.current_location || 'Campus'}</strong> with <strong className="text-emerald-600">Vegetarian</strong> diet. Ask for recommendations!
                    </p>
                  </div>

                  {/* 3 Clickable Easy Prompts */}
                  <div className="w-full pt-2 space-y-2 text-left">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Quick Questions (Click to test):
                    </span>
                    {quickScenarios.map((promptText, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(promptText)}
                        className="w-full p-3 rounded-xl bg-white hover:bg-indigo-50/60 border border-slate-200/90 hover:border-indigo-300 text-xs text-slate-700 hover:text-indigo-900 font-medium transition-all text-left flex items-center justify-between group shadow-2xs"
                      >
                        <span className="truncate pr-2">{promptText}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <BrightMessageItem key={idx} message={msg} />
                ))
              )}

              {isLoading && (
                <div className="flex space-x-3 p-3.5 rounded-xl bg-white border border-slate-200 items-center text-xs shadow-2xs">
                  <Loader2 className="h-4 w-4 text-indigo-600 animate-spin shrink-0" />
                  <span className="text-slate-600 font-medium">
                    Extracting context and reasoning over ontology graph...
                  </span>
                </div>
              )}
            </div>

            {/* Chat Input Bar with Microphone Button */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 bg-white border-t border-slate-200 shrink-0"
            >
              <div className="flex items-center space-x-2 bg-slate-50 rounded-xl p-1.5 border border-slate-200 focus-within:border-indigo-600 focus-within:bg-white transition-all shadow-xs">
                <input
                  type="text"
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder={isListening ? "Listening... Speak your question now!" : "Ask anything or click the microphone to talk..."}
                  className="flex-1 bg-transparent px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none font-medium"
                  disabled={isLoading}
                />

                {/* Voice / Mic Button */}
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`p-2 rounded-lg transition-all flex items-center justify-center shrink-0 ${
                    isListening
                      ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-200'
                      : 'bg-slate-200/80 hover:bg-slate-300 text-slate-700'
                  }`}
                  title={isListening ? "Listening... Click to stop" : "Click to speak with microphone"}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={isLoading || !inputQuery.trim()}
                  className="p-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-all shrink-0 shadow-xs"
                  title="Send Question"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Visualizer Panel (Google Map + Ontology Reasoning Pathway) */}
          <div className="lg:col-span-7 h-full">
            <VisualizerPanel
              graphData={graphData}
              onRefresh={loadData}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>

      {/* User Preferences & Context Modal */}
      <UserPreferencesModal
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        userProfile={userProfile}
        onSaveProfile={handleSaveProfile}
      />
    </div>
  );
}

// Crisp, Bright Message Bubble
function BrightMessageItem({ message }) {
  const isAssistant = message.sender === 'assistant';

  return (
    <div
      className={`p-4 rounded-2xl space-y-2 text-xs transition-all ${
        isAssistant
          ? 'bg-white border border-slate-200/90 shadow-xs text-slate-800'
          : 'bg-indigo-50 border border-indigo-200 text-indigo-950 font-medium'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-slate-900">
            {isAssistant ? 'ContextAI Assistant' : 'You'}
          </span>
          {isAssistant && (message.context?.detected_intent === 'concept_explanation' || message.content?.includes('Understanding ContextAI')) && (
            <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1">
              <Sparkles className="h-2.5 w-2.5 text-indigo-600" />
              <span>Concept Explainer</span>
            </span>
          )}
        </div>
        {message.context?.execution_time_ms && (
          <span className="text-[10px] text-slate-400 font-mono font-medium">
            {message.context.execution_time_ms} ms
          </span>
        )}
      </div>

      <div className="prose prose-slate prose-sm text-slate-700 leading-relaxed text-xs">
        <ReactMarkdown>{message.content}</ReactMarkdown>
      </div>

      {message.context?.extracted_entities?.length > 0 && (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
            Detected Context:
          </span>
          {message.context.extracted_entities.map((ent, i) => (
            <ContextPill key={i} category={ent.category} label={ent.label} text={ent.text} />
          ))}
        </div>
      )}
    </div>
  );
}
