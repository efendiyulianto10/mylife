import {
  LayoutDashboard, ListTodo, Wallet, Briefcase, Target, Repeat, StickyNote, Calendar, 
  Menu, X, Sparkles, Bot, Settings, Cloud, CloudOff
} from 'lucide-react';
import type { ActivePage } from '../types';
import { googleSheets } from '../services/googleSheets';
import { groqAI } from '../services/groqAI';

interface Props {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  isOpen: boolean;
  onToggle: () => void;
  lastSync: string | null;
}

const navItems: { id: ActivePage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tugas Harian', icon: ListTodo },
  { id: 'finance', label: 'Keuangan', icon: Wallet },
  { id: 'business', label: 'Bisnis', icon: Briefcase },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'habits', label: 'Kebiasaan', icon: Repeat },
  { id: 'notes', label: 'Catatan', icon: StickyNote },
  { id: 'calendar', label: 'Kalender', icon: Calendar },
];

export default function Sidebar({ activePage, onNavigate, isOpen, onToggle, lastSync }: Props) {
  const isGoogleConnected = googleSheets.isConfigured();
  const isAIConnected = groqAI.isConfigured();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={onToggle} />
      )}

      {/* Mobile toggle */}
      <button onClick={onToggle}
        className="fixed top-4 left-4 z-50 lg:hidden bg-white p-2.5 rounded-xl shadow-lg border border-gray-100">
        {isOpen ? <X className="w-5 h-5 text-gray-700" /> : <Menu className="w-5 h-5 text-gray-700" />}
      </button>

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 z-40 transition-transform duration-300 shadow-xl lg:shadow-none flex flex-col ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Logo */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2.5 rounded-xl">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-lg">MyLife</h1>
              <p className="text-xs text-gray-400">Personal Manager</p>
            </div>
          </div>
        </div>

        {/* Connection Status */}
        <div className="px-4 py-2 flex items-center gap-2 text-xs">
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${isGoogleConnected ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
            {isGoogleConnected ? <Cloud className="w-3 h-3" /> : <CloudOff className="w-3 h-3" />}
            <span>Sheets</span>
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${isAIConnected ? 'bg-purple-50 text-purple-600' : 'bg-gray-100 text-gray-400'}`}>
            <Bot className="w-3 h-3" />
            <span>AI</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {navItems.map(item => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); onToggle(); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-gray-100">
            <button
              onClick={() => { onNavigate('ai-assistant'); onToggle(); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                activePage === 'ai-assistant'
                  ? 'bg-purple-50 text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Bot className={`w-5 h-5 ${activePage === 'ai-assistant' ? 'text-purple-600' : 'text-gray-400'}`} />
              <span>AI Assistant</span>
              {isAIConnected && <Sparkles className="w-3 h-3 text-purple-400 ml-auto" />}
            </button>

            <button
              onClick={() => { onNavigate('settings'); onToggle(); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                activePage === 'settings'
                  ? 'bg-gray-100 text-gray-800 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Settings className={`w-5 h-5 ${activePage === 'settings' ? 'text-gray-700' : 'text-gray-400'}`} />
              <span>Pengaturan</span>
            </button>
          </div>
        </nav>

        {/* Sync Status */}
        <div className="p-4 border-t border-gray-100">
          {isGoogleConnected ? (
            <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl p-3">
              <div className="flex items-center gap-2 text-xs text-emerald-700">
                <Cloud className="w-4 h-4" />
                <span className="font-medium">Tersinkronisasi</span>
              </div>
              {lastSync && (
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(lastSync).toLocaleString('id-ID', { 
                    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' 
                  })}
                </p>
              )}
            </div>
          ) : (
            <div className="bg-amber-50 rounded-xl p-3">
              <p className="text-xs text-amber-700 font-medium">⚠️ Belum Terhubung</p>
              <p className="text-xs text-amber-600 mt-1">Buka Pengaturan untuk setup</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
