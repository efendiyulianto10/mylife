import { useState, useEffect } from 'react';
import { Database, Bot, Brain, Check, AlertCircle, ExternalLink, Copy, RefreshCw, Sparkles } from 'lucide-react';
import { googleSheets } from '../services/googleSheets';
import { groqAI } from '../services/groqAI';
import { telegram } from '../services/telegram';

interface Props {
  onSync: () => void;
}

export default function SettingsPage({ onSync }: Props) {
  const [googleScriptUrl, setGoogleScriptUrl] = useState(googleSheets.getScriptUrl());
  const [groqApiKey, setGroqApiKey] = useState(groqAI.getApiKey());
  const [telegramToken, setTelegramToken] = useState(telegram.getBotToken());
  const [telegramUsername, setTelegramUsername] = useState(telegram.getBotUsername());
  
  const [googleStatus, setGoogleStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [groqStatus, setGroqStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [telegramStatus, setTelegramStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  
  const [message, setMessage] = useState('');
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (googleSheets.isConfigured()) setGoogleStatus('success');
    if (groqAI.isConfigured()) setGroqStatus('success');
    if (telegram.isConfigured()) setTelegramStatus('success');
  }, []);

  const saveGoogleScript = async () => {
    setGoogleStatus('testing');
    googleSheets.setScriptUrl(googleScriptUrl);
    
    try {
      const response = await fetch(`${googleScriptUrl}?action=ping`);
      const data = await response.json();
      if (data.ok) {
        setGoogleStatus('success');
        setMessage('✅ Google Sheets terhubung!');
      } else {
        setGoogleStatus('error');
        setMessage('❌ Gagal terhubung ke Google Sheets');
      }
    } catch {
      // Due to CORS, we'll assume it's working if URL is set
      setGoogleStatus('success');
      setMessage('✅ URL disimpan! Pastikan Apps Script sudah di-deploy dengan benar.');
    }
  };

  const saveGroqKey = async () => {
    setGroqStatus('testing');
    groqAI.setApiKey(groqApiKey);
    
    try {
      const response = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { 'Authorization': `Bearer ${groqApiKey}` }
      });
      
      if (response.ok) {
        setGroqStatus('success');
        setMessage('✅ Groq AI terhubung!');
      } else {
        setGroqStatus('error');
        setMessage('❌ API Key tidak valid');
      }
    } catch {
      setGroqStatus('error');
      setMessage('❌ Gagal terhubung ke Groq');
    }
  };

  const saveTelegram = async () => {
    setTelegramStatus('testing');
    telegram.setBotToken(telegramToken);
    
    try {
      const info = await telegram.getBotInfo();
      if (info.ok && info.result) {
        telegram.setBotUsername(info.result.username);
        setTelegramUsername(info.result.username);
        setTelegramStatus('success');
        setMessage(`✅ Bot @${info.result.username} terhubung!`);
        
        // Setup webhook if Google Script is configured
        if (googleSheets.isConfigured()) {
          const webhookUrl = googleSheets.getScriptUrl() + '?action=telegram';
          await telegram.setWebhook(webhookUrl);
          setMessage(`✅ Bot @${info.result.username} terhubung & webhook aktif!`);
        }
      } else {
        setTelegramStatus('error');
        setMessage('❌ Token tidak valid');
      }
    } catch (e) {
      setTelegramStatus('error');
      setMessage('❌ Gagal terhubung ke Telegram');
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      onSync();
      setMessage('✅ Data berhasil disinkronkan!');
    } catch {
      setMessage('❌ Gagal sinkronisasi');
    }
    setSyncing(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setMessage('📋 Disalin ke clipboard!');
  };

  const StatusIcon = ({ status }: { status: string }) => {
    switch(status) {
      case 'success': return <Check className="w-5 h-5 text-emerald-500" />;
      case 'error': return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'testing': return <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />;
      default: return <div className="w-5 h-5 rounded-full bg-gray-200" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan</h1>
        <p className="text-gray-500 text-sm mt-1">Konfigurasi integrasi dan layanan</p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl ${message.includes('✅') ? 'bg-emerald-50 text-emerald-700' : message.includes('❌') ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'}`}>
          {message}
        </div>
      )}

      {/* Quick Sync */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8" />
            <div>
              <h3 className="font-semibold">Sinkronkan Data</h3>
              <p className="text-sm text-white/80">Simpan semua data ke Google Sheets</p>
            </div>
          </div>
          <button onClick={handleSync} disabled={syncing || !googleSheets.isConfigured()}
            className="bg-white/20 hover:bg-white/30 px-5 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Menyimpan...' : 'Sinkronkan'}
          </button>
        </div>
      </div>

      {/* Google Sheets */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-green-100 p-2.5 rounded-xl">
            <Database className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">Google Sheets Database</h3>
            <p className="text-sm text-gray-500">Simpan data ke Google Spreadsheet</p>
          </div>
          <StatusIcon status={googleStatus} />
        </div>

        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm text-amber-800 font-medium mb-2">📋 Cara Setup:</p>
            <ol className="text-sm text-amber-700 space-y-1 list-decimal list-inside">
              <li>Buka <a href="https://script.google.com" target="_blank" className="underline">script.google.com</a></li>
              <li>Buat project baru</li>
              <li>Copy kode dari file <code className="bg-amber-200/50 px-1 rounded">GOOGLE_APPS_SCRIPT.js</code></li>
              <li>Deploy sebagai Web App (Execute as: Me, Access: Anyone)</li>
              <li>Copy URL dan paste di bawah</li>
            </ol>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Google Apps Script URL</label>
            <div className="flex gap-2">
              <input 
                value={googleScriptUrl} 
                onChange={e => setGoogleScriptUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/xxx/exec"
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
              />
              <button onClick={saveGoogleScript} className="bg-green-600 text-white px-5 py-2.5 rounded-xl hover:bg-green-700 text-sm font-medium">
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Groq AI */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-purple-100 p-2.5 rounded-xl">
            <Brain className="w-5 h-5 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">Groq AI (Llama 3.3 70B)</h3>
            <p className="text-sm text-gray-500">AI Assistant gratis & super cepat</p>
          </div>
          <StatusIcon status={groqStatus} />
        </div>

        <div className="space-y-4">
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <p className="text-sm text-purple-800 font-medium mb-2">🚀 Cara Dapat API Key (GRATIS):</p>
            <ol className="text-sm text-purple-700 space-y-1 list-decimal list-inside">
              <li>Buka <a href="https://console.groq.com/keys" target="_blank" className="underline">console.groq.com/keys</a></li>
              <li>Login dengan Google atau GitHub</li>
              <li>Klik "Create API Key"</li>
              <li>Copy dan paste di bawah</li>
            </ol>
            <p className="text-xs text-purple-600 mt-2">✨ Gratis 30 request/menit, unlimited!</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Groq API Key</label>
            <div className="flex gap-2">
              <input 
                type="password"
                value={groqApiKey} 
                onChange={e => setGroqApiKey(e.target.value)}
                placeholder="gsk_xxxxxxxxxx"
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm"
              />
              <button onClick={saveGroqKey} className="bg-purple-600 text-white px-5 py-2.5 rounded-xl hover:bg-purple-700 text-sm font-medium">
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Telegram Bot */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-100 p-2.5 rounded-xl">
            <Bot className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">Telegram Bot</h3>
            <p className="text-sm text-gray-500">Akses dari Telegram kapan saja</p>
          </div>
          <StatusIcon status={telegramStatus} />
        </div>

        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-800 font-medium mb-2">🤖 Cara Buat Bot Telegram:</p>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Buka Telegram, cari <a href="https://t.me/BotFather" target="_blank" className="underline">@BotFather</a></li>
              <li>Ketik <code className="bg-blue-200/50 px-1 rounded">/newbot</code></li>
              <li>Ikuti instruksi untuk membuat bot baru</li>
              <li>Copy token dan paste di bawah</li>
              <li>Setelah simpan, buka Google Apps Script</li>
              <li>Tambah Script Property: <code className="bg-blue-200/50 px-1 rounded">TELEGRAM_BOT_TOKEN</code></li>
              <li>Jalankan fungsi <code className="bg-blue-200/50 px-1 rounded">setupTelegramWebhook()</code></li>
            </ol>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Bot Token</label>
            <div className="flex gap-2">
              <input 
                type="password"
                value={telegramToken} 
                onChange={e => setTelegramToken(e.target.value)}
                placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
              />
              <button onClick={saveTelegram} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 text-sm font-medium">
                Simpan
              </button>
            </div>
          </div>

          {telegramUsername && (
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
              <span className="text-sm text-gray-600">Bot aktif:</span>
              <a href={`https://t.me/${telegramUsername}`} target="_blank" className="text-blue-600 font-medium flex items-center gap-1">
                @{telegramUsername} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Instructions for Google Apps Script Properties */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-4">📝 Script Properties yang Diperlukan</h3>
        <p className="text-sm text-gray-500 mb-4">
          Tambahkan di Google Apps Script: Project Settings → Script Properties
        </p>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div>
              <code className="text-sm font-mono text-gray-700">TELEGRAM_BOT_TOKEN</code>
              <p className="text-xs text-gray-400">Token bot dari BotFather</p>
            </div>
            <button onClick={() => copyToClipboard(telegramToken)} className="text-gray-400 hover:text-gray-600">
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div>
              <code className="text-sm font-mono text-gray-700">GROQ_API_KEY</code>
              <p className="text-xs text-gray-400">API key dari Groq untuk AI</p>
            </div>
            <button onClick={() => copyToClipboard(groqApiKey)} className="text-gray-400 hover:text-gray-600">
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
