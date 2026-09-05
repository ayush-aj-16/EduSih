import React, { useState, useEffect, useRef } from 'react';
import { aiAPI, materialAPI } from '../../services/api';
import { ChatMessage, LearningMaterial } from '../../types';
import {
  Bot,
  Send,
  Sparkles,
  User,
  BookOpen,
  FileText,
  HelpCircle,
  Clock,
  Layers,
} from 'lucide-react';

export const AIAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch initial chat history & materials
    aiAPI.getHistory().then(res => {
      if (res.data.success && res.data.history?.length) {
        setMessages(res.data.history);
      } else {
        setMessages([
          {
            sender: 'bot',
            text: "Hello! I am SkillBot AI, your specialized competency intelligence assistant for India's Official Statistical System. You can ask me about statistical survey design, sampling weights, national accounts (SNA 2008), Python pipelines, or iGOT Karmayogi course recommendations.",
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    });

    materialAPI.getMaterials().then(res => {
      if (res.data.success) {
        setMaterials(res.data.materials);
      }
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiAPI.sendMessage({
        message: text.trim(),
        documentId: selectedDocId || undefined,
      });

      if (res.data.success) {
        const botMsg: ChatMessage = {
          sender: 'bot',
          text: res.data.reply,
          timestamp: res.data.timestamp || new Date().toISOString(),
          sources: res.data.sources,
        };
        setMessages(prev => [...prev, botMsg]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: 'I encountered an error retrieving data. Please try again.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    'How do I calculate sampling weights in NSSO surveys?',
    'What are the core requirements for Senior Statistical Officer (SSO)?',
    'Recommend an iGOT Karmayogi course for Python data pipelines',
    'Explain the Gross Value Added (GVA) calculation under SNA 2008',
  ];

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Chat Top Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">SkillBot AI Assistant</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                RAG Active
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Official Statistical System Intelligence Grounded in MoSPI Knowledge</p>
          </div>
        </div>

        {/* Document Filter for RAG Grounding */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Ground in Doc:</span>
          <select
            value={selectedDocId}
            onChange={e => setSelectedDocId(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none max-w-[200px]"
          >
            <option value="">All MoSPI Knowledge Base</option>
            {materials.map(m => (
              <option key={m._id} value={m._id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg, idx) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={idx} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
              {!isUser && (
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed space-y-2 ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-tr-xs shadow-xs'
                    : 'bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-xs'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>

                {/* Sources grounding citation */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="pt-2 mt-2 border-t border-slate-200 text-[11px] text-blue-700 font-medium space-y-1">
                    <span className="font-bold flex items-center gap-1">
                      <BookOpen className="w-3 h-3" /> Grounded In:
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                      {msg.sources.map((src, sIdx) => (
                        <li key={sIdx} className="truncate">{src}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 text-xs font-bold">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl rounded-tl-xs bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-600 animate-ping"></div>
              <span>Searching MoSPI embeddings & generating response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompt Pills */}
      <div className="px-4 py-2 bg-slate-50/50 border-t border-slate-100 flex items-center gap-2 overflow-x-auto shrink-0">
        <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">Suggested:</span>
        {samplePrompts.map((prompt, pIdx) => (
          <button
            key={pIdx}
            onClick={() => handleSend(prompt)}
            className="px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 text-slate-600 text-[11px] font-medium whitespace-nowrap transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Input Bar */}
      <div className="p-4 border-t border-slate-200 bg-white shrink-0">
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask SkillBot about official statistical standards, survey formulas, or courses..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm transition-all shadow-xs disabled:opacity-50 flex items-center gap-1.5"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
