// Telegram Bot Service
// Note: This file contains helper functions for Telegram integration
// The actual bot runs on a server (see SETUP_GUIDE.md for deployment instructions)

class TelegramService {
  private botToken: string = '';

  setBotToken(token: string) {
    this.botToken = token;
    localStorage.setItem('mlm_telegram_token', token);
  }

  getBotToken(): string {
    if (!this.botToken) {
      this.botToken = localStorage.getItem('mlm_telegram_token') || '';
    }
    return this.botToken;
  }

  isConfigured(): boolean {
    return !!this.getBotToken();
  }

  getBotUsername(): string {
    return localStorage.getItem('mlm_telegram_username') || '';
  }

  setBotUsername(username: string) {
    localStorage.setItem('mlm_telegram_username', username);
  }

  // Generate webhook URL for Google Apps Script
  getWebhookUrl(scriptUrl: string): string {
    return `${scriptUrl}?action=telegram`;
  }

  // Set webhook via Telegram API
  async setWebhook(webhookUrl: string): Promise<{ ok: boolean; description?: string }> {
    const token = this.getBotToken();
    if (!token) throw new Error('Bot token not configured');

    const response = await fetch(
      `https://api.telegram.org/bot${token}/setWebhook?url=${encodeURIComponent(webhookUrl)}`
    );
    return response.json();
  }

  // Get bot info
  async getBotInfo(): Promise<{ ok: boolean; result?: { username: string; first_name: string } }> {
    const token = this.getBotToken();
    if (!token) throw new Error('Bot token not configured');

    const response = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    return response.json();
  }

  // Send message via bot
  async sendMessage(chatId: string, text: string): Promise<boolean> {
    const token = this.getBotToken();
    if (!token) return false;

    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
        }),
      });
      const result = await response.json();
      return result.ok;
    } catch {
      return false;
    }
  }

  // Generate Telegram Bot code for Google Apps Script
  generateAppsScriptCode(): string {
    return `
// ============================================
// TELEGRAM BOT HANDLER FOR GOOGLE APPS SCRIPT
// Add this to your Google Apps Script project
// ============================================

function handleTelegramWebhook(e) {
  const BOT_TOKEN = '${this.getBotToken() || 'YOUR_BOT_TOKEN'}';
  const GROQ_API_KEY = PropertiesService.getScriptProperties().getProperty('GROQ_API_KEY') || '';
  
  try {
    const update = JSON.parse(e.postData.contents);
    const message = update.message;
    
    if (!message || !message.text) return;
    
    const chatId = message.chat.id;
    const text = message.text;
    const command = text.split(' ')[0].toLowerCase();
    
    let response = '';
    
    switch(command) {
      case '/start':
        response = '👋 Halo! Saya adalah MyLife Bot.\\n\\nPerintah tersedia:\\n/tugas - Lihat tugas\\n/keuangan - Ringkasan keuangan\\n/tambahtugas [judul] - Tambah tugas\\n/tambahpengeluaran [jumlah] [kategori] [deskripsi]\\n/ai [pertanyaan] - Tanya AI';
        break;
        
      case '/tugas':
        const tasks = getSheetData('tasks');
        const pending = tasks.filter(t => !t.completed);
        response = '📋 *Tugas Pending:*\\n' + 
          (pending.length > 0 
            ? pending.slice(0, 10).map((t, i) => \`\${i+1}. \${t.title}\`).join('\\n')
            : 'Tidak ada tugas pending! 🎉');
        break;
        
      case '/keuangan':
        const tx = getSheetData('transactions');
        const income = tx.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
        const expense = tx.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
        response = \`💰 *Ringkasan Keuangan:*\\n\\n📈 Pemasukan: Rp \${income.toLocaleString('id-ID')}\\n📉 Pengeluaran: Rp \${expense.toLocaleString('id-ID')}\\n💵 Saldo: Rp \${(income - expense).toLocaleString('id-ID')}\`;
        break;
        
      case '/tambahtugas':
        const taskTitle = text.replace('/tambahtugas', '').trim();
        if (taskTitle) {
          addToSheet('tasks', {
            id: Utilities.getUuid(),
            title: taskTitle,
            description: '',
            category: 'personal',
            priority: 'medium',
            completed: false,
            dueDate: new Date().toISOString().split('T')[0],
            createdAt: new Date().toISOString()
          });
          response = '✅ Tugas berhasil ditambahkan: ' + taskTitle;
        } else {
          response = '❌ Gunakan: /tambahtugas [judul tugas]';
        }
        break;
        
      case '/tambahpengeluaran':
        const parts = text.replace('/tambahpengeluaran', '').trim().split(' ');
        if (parts.length >= 2) {
          const amount = parseFloat(parts[0]);
          const category = parts[1];
          const desc = parts.slice(2).join(' ') || category;
          
          addToSheet('transactions', {
            id: Utilities.getUuid(),
            title: desc,
            amount: amount,
            type: 'expense',
            category: category,
            date: new Date().toISOString().split('T')[0],
            note: ''
          });
          response = \`✅ Pengeluaran dicatat:\\n💸 Rp \${amount.toLocaleString('id-ID')}\\n📂 Kategori: \${category}\`;
        } else {
          response = '❌ Gunakan: /tambahpengeluaran [jumlah] [kategori] [deskripsi]';
        }
        break;
        
      case '/ai':
        const question = text.replace('/ai', '').trim();
        if (question && GROQ_API_KEY) {
          response = askGroqAI(question, GROQ_API_KEY);
        } else if (!GROQ_API_KEY) {
          response = '❌ AI belum dikonfigurasi. Tambahkan GROQ_API_KEY di Script Properties.';
        } else {
          response = '❌ Gunakan: /ai [pertanyaan]';
        }
        break;
        
      default:
        if (GROQ_API_KEY && !text.startsWith('/')) {
          response = askGroqAI(text, GROQ_API_KEY);
        } else {
          response = '❓ Perintah tidak dikenal. Ketik /start untuk bantuan.';
        }
    }
    
    sendTelegramMessage(chatId, response, BOT_TOKEN);
    
  } catch (error) {
    Logger.log('Telegram error: ' + error);
  }
}

function sendTelegramMessage(chatId, text, botToken) {
  const url = \`https://api.telegram.org/bot\${botToken}/sendMessage\`;
  UrlFetchApp.fetch(url, {
    method: 'POST',
    contentType: 'application/json',
    payload: JSON.stringify({
      chat_id: chatId,
      text: text,
      parse_mode: 'Markdown'
    })
  });
}

function askGroqAI(question, apiKey) {
  const tasks = getSheetData('tasks');
  const transactions = getSheetData('transactions');
  
  const context = \`Data pengguna:
- \${tasks.filter(t => !t.completed).length} tugas pending
- Total pemasukan: Rp \${transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0).toLocaleString('id-ID')}
- Total pengeluaran: Rp \${transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0).toLocaleString('id-ID')}\`;
  
  const response = UrlFetchApp.fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + apiKey,
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'Kamu adalah asisten pribadi yang membantu mengelola kehidupan pengguna. Jawab singkat dan helpful dalam Bahasa Indonesia. ' + context },
        { role: 'user', content: question }
      ],
      max_tokens: 500,
      temperature: 0.7
    })
  });
  
  const data = JSON.parse(response.getContentText());
  return data.choices[0].message.content;
}
`;
  }
}

export const telegram = new TelegramService();
