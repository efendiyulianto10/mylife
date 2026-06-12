import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Lightbulb, TrendingUp, ListTodo, RefreshCw } from 'lucide-react';
import { groqAI } from '../services/groqAI';
import type { Task, Transaction, BusinessProject, Goal, Habit, AIMessage } from '../types';

interface Props {
  tasks: Task[];
  transactions: Transaction[];
  projects: BusinessProject[];
  goals: Goal[];
  habits: Habit[];
  onNavigate: (page: string) => void;
}

const quickPrompts = [
  { icon: '📋', text: 'Apa tugas prioritas hari ini?' },
  { icon: '💰', text: 'Analisis keuangan saya' },
  { icon: '💡', text: 'Berikan tips produktivitas' },
  { icon: '🎯', text: 'Bagaimana progress goal saya?' },
  { icon: '📊', text: 'Ringkasan mingguan' },
  { icon: '🚀', text: 'Saran untuk meningkatkan bisnis' },
];

export default function AIAssistantPage({ tasks, transactions, projects, goals, habits, onNavigate }: Props) {
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [dailySummary, setDailySummary] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isConfigured = groqAI.isConfigured();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isConfigured && !dailySummary) {
      loadDailySummary();
    }
  }, [isConfigured]);

  const loadDailySummary = async () => {
    setLoadingSummary(true);
    try {
      const summary = await groqAI.getDailySummary({ tasks, transactions, habits });
      setDailySummary(summary);
    } catch (e) {
      console.error('Failed to load summary:', e);
    }
    setLoadingSummary(false);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: AIMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await groqAI.askAssistant(
        text,
        { tasks, transactions, projects, goals, habits },
        messages
      );

      const assistantMessage: AIMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      const errorMessage: AIMessage = {
        role: 'assistant',
        content: `❌ Error: ${error.message || 'Gagal mendapatkan respons dari AI'}`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setLoading(false);
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
    sendMessage(prompt);
  };

  if (!isConfigured) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Assistant</h1>
          <p className="text-gray-500 text-sm mt-1">Asisten pintar untuk membantu Anda</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
          <div className="bg-purple-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Bot className="w-8 h-8 text-purple-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">AI Belum Dikonfigurasi</h2>
          <p className="text-gray-500 mb-6">
            Tambahkan Groq API Key di pengaturan untuk mengaktifkan AI Assistant
          </p>
          <button
            onClick={() => onNavigate('settings')}
            className="bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-700 font-medium"
          >
            Buka Pengaturan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-120px)] flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Assistant</h1>
          <p className="text-gray-500 text-sm mt-1">Tanya apapun tentang kehidupan Anda</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4" />
          <span>Llama 3.3 70B</span>
        </div>
      </div>

      {/* Daily Summary */}
      <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="w-5 h-5" />
          <span className="font-semibold">Ringkasan Hari Ini</span>
          <button onClick={loadDailySummary} className="ml-auto text-white/70 hover:text-white">
            <RefreshCw className={`w-4 h-4 ${loadingSummary ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <p className="text-white/90 text-sm">
          {loadingSummary ? 'Memuat ringkasan...' : dailySummary || 'Klik refresh untuk mendapatkan ringkasan AI'}
        </p>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <Bot className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">Mulai percakapan dengan AI Assistant</p>
              
              {/* Quick Prompts */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-w-lg mx-auto">
                {quickPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickPrompt(prompt.text)}
                    className="text-left p-3 rounded-xl bg-gray-50 hover:bg-purple-50 hover:border-purple-200 border border-gray-100 transition-colors"
                  >
                    <span className="text-lg mb-1 block">{prompt.icon}</span>
                    <span className="text-xs text-gray-600">{prompt.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-purple-600" />
                  </div>
                )}
                <div className={`max-w-[80%] p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                }`}>
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <p className={`text-xs mt-2 ${msg.role === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                )}
              </div>
            ))
          )}
          
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                <Bot className="w-4 h-4 text-purple-600" />
              </div>
              <div className="bg-gray-100 p-4 rounded-2xl rounded-bl-none">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-100">
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya sesuatu..."
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 text-center">
          <ListTodo className="w-5 h-5 text-blue-500 mx-auto mb-1" />
          <p className="text-lg font-bold text-gray-800">{tasks.filter(t => !t.completed).length}</p>
          <p className="text-xs text-gray-400">Tugas Pending</p>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 text-center">
          <TrendingUp className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
          <p className="text-lg font-bold text-gray-800">
            Rp {(transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0) - 
                 transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)).toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-gray-400">Saldo</p>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 text-center">
          <Sparkles className="w-5 h-5 text-purple-500 mx-auto mb-1" />
          <p className="text-lg font-bold text-gray-800">{goals.length > 0 ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0}%</p>
          <p className="text-xs text-gray-400">Avg Progress</p>
        </div>
      </div>
    </div>
  );
}
