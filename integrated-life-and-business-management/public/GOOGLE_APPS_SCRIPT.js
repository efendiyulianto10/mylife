/**
 * ============================================
 * MyLife Manager - Google Apps Script Backend
 * ============================================
 * 
 * CARA SETUP:
 * 1. Buka https://script.google.com
 * 2. Buat project baru
 * 3. Copy-paste SELURUH kode ini
 * 4. Klik Deploy > New deployment
 * 5. Pilih Web app
 * 6. Execute as: Me
 * 7. Who has access: Anyone
 * 8. Deploy dan copy URL-nya
 * 
 * UNTUK TELEGRAM BOT:
 * 1. Project Settings > Script Properties
 * 2. Tambah: TELEGRAM_BOT_TOKEN = token_bot_anda
 * 3. Tambah: GROQ_API_KEY = key_groq_anda
 * 4. Jalankan setupTelegramWebhook()
 */

// ========== HANDLER UTAMA ==========

function doGet(e) {
  // Handle CORS preflight
  const output = handleRequest(e, 'GET');
  return output;
}

function doPost(e) {
  const output = handleRequest(e, 'POST');
  return output;
}

function handleRequest(e, method) {
  try {
    // Check if Telegram webhook
    if (e.postData && e.postData.contents) {
      try {
        const data = JSON.parse(e.postData.contents);
        if (data.update_id || data.message) {
          return handleTelegramWebhook(e);
        }
      } catch(err) {
        // Not JSON, continue
      }
    }
    
    if (method === 'GET') {
      const action = e.parameter.action || 'ping';
      
      switch(action) {
        case 'getData':
          return createJsonResponse(getData(e.parameter.sheet));
        case 'ping':
          return createJsonResponse({ 
            ok: true, 
            message: 'MyLife Manager API aktif!',
            spreadsheetUrl: getSpreadsheet().getUrl()
          });
        case 'getSpreadsheetUrl':
          return createJsonResponse({ url: getSpreadsheet().getUrl() });
        default:
          return createJsonResponse({ error: 'Unknown action: ' + action });
      }
    }
    
    if (method === 'POST') {
      const data = JSON.parse(e.postData.contents);
      const action = data.action;
      
      switch(action) {
        case 'addRow':
          return createJsonResponse(addRow(data.sheet, data.data));
        case 'updateRow':
          return createJsonResponse(updateRow(data.sheet, data.id, data.data));
        case 'deleteRow':
          return createJsonResponse(deleteRow(data.sheet, data.id));
        case 'syncAll':
          return createJsonResponse(syncAllData(data.data));
        default:
          return createJsonResponse({ error: 'Unknown action: ' + action });
      }
    }
    
  } catch (error) {
    Logger.log('Error: ' + error.message);
    return createJsonResponse({ error: error.message });
  }
}

function createJsonResponse(data) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

// ========== SPREADSHEET FUNCTIONS ==========

function getSpreadsheet() {
  const props = PropertiesService.getScriptProperties();
  let ssId = props.getProperty('SPREADSHEET_ID');
  let ss;
  
  if (ssId) {
    try {
      ss = SpreadsheetApp.openById(ssId);
      return ss;
    } catch (e) {
      Logger.log('Spreadsheet not found, creating new one...');
    }
  }
  
  // Create new spreadsheet
  ss = SpreadsheetApp.create('MyLife Manager Data');
  ssId = ss.getId();
  props.setProperty('SPREADSHEET_ID', ssId);
  
  // Create all sheets with headers
  const sheets = {
    tasks: ['id', 'title', 'description', 'category', 'priority', 'completed', 'dueDate', 'createdAt'],
    transactions: ['id', 'title', 'amount', 'type', 'category', 'date', 'note'],
    projects: ['id', 'name', 'description', 'status', 'priority', 'deadline', 'progress', 'tasks', 'revenue', 'createdAt'],
    goals: ['id', 'title', 'description', 'category', 'targetDate', 'progress', 'milestones', 'createdAt'],
    notes: ['id', 'title', 'content', 'category', 'pinned', 'createdAt', 'updatedAt'],
    habits: ['id', 'name', 'icon', 'frequency', 'completedDates', 'createdAt'],
    events: ['id', 'title', 'date', 'time', 'description', 'type']
  };
  
  let isFirst = true;
  for (const [sheetName, headers] of Object.entries(sheets)) {
    let sheet;
    if (isFirst) {
      sheet = ss.getSheets()[0];
      sheet.setName(sheetName);
      isFirst = false;
    } else {
      sheet = ss.insertSheet(sheetName);
    }
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  
  Logger.log('Created new spreadsheet: ' + ss.getUrl());
  return ss;
}

function getHeaders(sheetName) {
  const headers = {
    tasks: ['id', 'title', 'description', 'category', 'priority', 'completed', 'dueDate', 'createdAt'],
    transactions: ['id', 'title', 'amount', 'type', 'category', 'date', 'note'],
    projects: ['id', 'name', 'description', 'status', 'priority', 'deadline', 'progress', 'tasks', 'revenue', 'createdAt'],
    goals: ['id', 'title', 'description', 'category', 'targetDate', 'progress', 'milestones', 'createdAt'],
    notes: ['id', 'title', 'content', 'category', 'pinned', 'createdAt', 'updatedAt'],
    habits: ['id', 'name', 'icon', 'frequency', 'completedDates', 'createdAt'],
    events: ['id', 'title', 'date', 'time', 'description', 'type']
  };
  return headers[sheetName] || ['id', 'data'];
}

function getData(sheetName) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    return { data: [], sheet: sheetName, error: 'Sheet not found' };
  }
  
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return { data: [], sheet: sheetName };
  }
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  
  const result = rows.map(row => {
    const obj = {};
    headers.forEach((header, i) => {
      let value = row[i];
      
      // Parse JSON fields (arrays/objects)
      if (['milestones', 'completedDates', 'tasks'].includes(header)) {
        if (typeof value === 'string' && value.trim()) {
          try { 
            value = JSON.parse(value); 
          } catch(e) { 
            value = []; 
          }
        } else {
          value = [];
        }
      }
      
      // Parse boolean
      if (['completed', 'pinned'].includes(header)) {
        value = value === true || value === 'true' || value === 'TRUE' || value === 1;
      }
      
      // Parse number
      if (['amount', 'progress', 'revenue'].includes(header)) {
        value = Number(value) || 0;
      }
      
      obj[header] = value;
    });
    return obj;
  }).filter(obj => obj.id); // Filter out empty rows
  
  return { data: result, sheet: sheetName, count: result.length };
}

function getSheetData(sheetName) {
  return getData(sheetName).data || [];
}

function addRow(sheetName, rowData) {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    const headers = getHeaders(sheetName);
    sheet = ss.insertSheet(sheetName);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  
  const headers = getHeaders(sheetName);
  const row = headers.map(h => {
    let val = rowData[h];
    if (val === undefined || val === null) return '';
    if (Array.isArray(val) || (typeof val === 'object' && val !== null)) {
      return JSON.stringify(val);
    }
    return val;
  });
  
  sheet.appendRow(row);
  return { success: true, id: rowData.id };
}

function addToSheet(sheetName, rowData) {
  return addRow(sheetName, rowData);
}

function updateRow(sheetName, id, newData) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    return { success: false, error: 'Sheet not found: ' + sheetName };
  }
  
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    return { success: false, error: 'No data in sheet' };
  }
  
  const headers = data[0];
  const idIndex = headers.indexOf('id');
  
  if (idIndex === -1) {
    return { success: false, error: 'No id column found' };
  }
  
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idIndex]) === String(id)) {
      headers.forEach((h, j) => {
        if (newData.hasOwnProperty(h)) {
          let val = newData[h];
          if (Array.isArray(val) || (typeof val === 'object' && val !== null)) {
            val = JSON.stringify(val);
          }
          sheet.getRange(i + 1, j + 1).setValue(val);
        }
      });
      return { success: true, id: id };
    }
  }
  
  return { success: false, error: 'Row not found with id: ' + id };
}

function deleteRow(sheetName, id) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    return { success: false, error: 'Sheet not found' };
  }
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idIndex = headers.indexOf('id');
  
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idIndex]) === String(id)) {
      sheet.deleteRow(i + 1);
      return { success: true, id: id };
    }
  }
  
  return { success: false, error: 'Row not found' };
}

function syncAllData(allData) {
  const ss = getSpreadsheet();
  const results = {};
  
  for (const [sheetName, items] of Object.entries(allData)) {
    let sheet = ss.getSheetByName(sheetName);
    const headers = getHeaders(sheetName);
    
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    
    // Clear existing data
    sheet.clear();
    
    // Write headers
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    
    // Write data
    if (items && items.length > 0) {
      const rows = items.map(item => {
        return headers.map(h => {
          let val = item[h];
          if (val === undefined || val === null) return '';
          if (Array.isArray(val) || (typeof val === 'object' && val !== null)) {
            return JSON.stringify(val);
          }
          return val;
        });
      });
      
      sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
    }
    
    results[sheetName] = { synced: items ? items.length : 0 };
  }
  
  return { success: true, results: results, timestamp: new Date().toISOString() };
}

// ========== TELEGRAM BOT ==========

function handleTelegramWebhook(e) {
  const props = PropertiesService.getScriptProperties();
  const BOT_TOKEN = props.getProperty('TELEGRAM_BOT_TOKEN');
  const GROQ_API_KEY = props.getProperty('GROQ_API_KEY');
  
  if (!BOT_TOKEN) {
    Logger.log('TELEGRAM_BOT_TOKEN not configured');
    return createJsonResponse({ error: 'Bot token not configured' });
  }
  
  try {
    const update = JSON.parse(e.postData.contents);
    const message = update.message;
    
    if (!message || !message.text) {
      return createJsonResponse({ ok: true });
    }
    
    const chatId = message.chat.id;
    const text = message.text.trim();
    const command = text.split(' ')[0].toLowerCase();
    const args = text.substring(command.length).trim();
    
    let response = '';
    
    switch(command) {
      case '/start':
        response = `👋 *Selamat datang di MyLife Manager Bot!*

📋 *Tugas:*
/tugas - Lihat tugas pending
/tambahtugas [judul] - Tambah tugas
/selesai [nomor] - Tandai selesai

💰 *Keuangan:*
/keuangan - Ringkasan keuangan
/keluar [jumlah] [kategori] [desc] - Catat pengeluaran
/masuk [jumlah] [kategori] [desc] - Catat pemasukan

🤖 *AI Assistant:*
/ai [pertanyaan] - Tanya AI
/ringkasan - Ringkasan harian

Atau langsung ketik pertanyaan untuk chat dengan AI! 🚀`;
        break;
        
      case '/tugas':
        const tasks = getSheetData('tasks');
        const pending = tasks.filter(t => !t.completed);
        
        if (pending.length === 0) {
          response = '🎉 *Tidak ada tugas pending!*\n\nSemua tugas sudah selesai. Kerja bagus!';
        } else {
          const priorityEmoji = { urgent: '🔴', high: '🟠', medium: '🟡', low: '🟢' };
          response = '📋 *Tugas Pending:*\n\n' + 
            pending.slice(0, 15).map((t, i) => {
              const emoji = priorityEmoji[t.priority] || '⚪';
              const date = t.dueDate ? ` _(${t.dueDate})_` : '';
              return `${i+1}. ${emoji} ${t.title}${date}`;
            }).join('\n');
          
          if (pending.length > 15) {
            response += `\n\n_...dan ${pending.length - 15} tugas lainnya_`;
          }
          response += '\n\n💡 Ketik /selesai [nomor] untuk menyelesaikan tugas';
        }
        break;
        
      case '/selesai':
        const taskNum = parseInt(args) - 1;
        const allTasks = getSheetData('tasks');
        const pendingTasks = allTasks.filter(t => !t.completed);
        
        if (isNaN(taskNum) || taskNum < 0 || taskNum >= pendingTasks.length) {
          response = '❌ Nomor tidak valid.\n\nGunakan: /selesai [nomor]\nContoh: /selesai 1';
        } else {
          const task = pendingTasks[taskNum];
          updateRow('tasks', task.id, { completed: true });
          response = `✅ *Tugas selesai!*\n\n~${task.title}~\n\n💪 Kerja bagus! Lanjutkan!`;
        }
        break;
        
      case '/tambahtugas':
        if (!args) {
          response = '❌ Tulis judul tugas.\n\nGunakan: /tambahtugas [judul]\nContoh: /tambahtugas Meeting jam 3';
        } else {
          const newTask = {
            id: Utilities.getUuid(),
            title: args,
            description: '',
            category: 'personal',
            priority: 'medium',
            completed: false,
            dueDate: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'),
            createdAt: new Date().toISOString()
          };
          addToSheet('tasks', newTask);
          response = `✅ *Tugas ditambahkan!*\n\n📝 ${args}\n📅 Deadline: Hari ini`;
        }
        break;
        
      case '/keuangan':
        const tx = getSheetData('transactions');
        const income = tx.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
        const expense = tx.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
        const balance = income - expense;
        
        // Group by category
        const expByCat = {};
        tx.filter(t => t.type === 'expense').forEach(t => {
          expByCat[t.category] = (expByCat[t.category] || 0) + Number(t.amount);
        });
        
        response = `💰 *Ringkasan Keuangan*

📈 Pemasukan: Rp ${formatNumber(income)}
📉 Pengeluaran: Rp ${formatNumber(expense)}
💵 *Saldo: Rp ${formatNumber(balance)}*`;
        
        if (Object.keys(expByCat).length > 0) {
          response += '\n\n📊 *Pengeluaran per Kategori:*\n';
          response += Object.entries(expByCat)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([cat, amt]) => `• ${cat}: Rp ${formatNumber(amt)}`)
            .join('\n');
        }
        break;
        
      case '/keluar':
      case '/pengeluaran':
        const expParts = args.split(' ');
        if (expParts.length < 2) {
          response = '❌ Format salah.\n\nGunakan: /keluar [jumlah] [kategori] [deskripsi]\nContoh: /keluar 50000 Makanan Makan siang';
        } else {
          const amount = parseNumber(expParts[0]);
          const category = expParts[1];
          const desc = expParts.slice(2).join(' ') || category;
          
          if (isNaN(amount) || amount <= 0) {
            response = '❌ Jumlah tidak valid. Gunakan angka.';
          } else {
            addToSheet('transactions', {
              id: Utilities.getUuid(),
              title: desc,
              amount: amount,
              type: 'expense',
              category: category,
              date: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'),
              note: 'via Telegram'
            });
            response = `✅ *Pengeluaran dicatat!*\n\n💸 Rp ${formatNumber(amount)}\n📂 ${category}\n📝 ${desc}`;
          }
        }
        break;
        
      case '/masuk':
      case '/pemasukan':
        const incParts = args.split(' ');
        if (incParts.length < 2) {
          response = '❌ Format salah.\n\nGunakan: /masuk [jumlah] [kategori] [deskripsi]\nContoh: /masuk 5000000 Gaji Gaji bulanan';
        } else {
          const amount = parseNumber(incParts[0]);
          const category = incParts[1];
          const desc = incParts.slice(2).join(' ') || category;
          
          if (isNaN(amount) || amount <= 0) {
            response = '❌ Jumlah tidak valid. Gunakan angka.';
          } else {
            addToSheet('transactions', {
              id: Utilities.getUuid(),
              title: desc,
              amount: amount,
              type: 'income',
              category: category,
              date: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'),
              note: 'via Telegram'
            });
            response = `✅ *Pemasukan dicatat!*\n\n💵 Rp ${formatNumber(amount)}\n📂 ${category}\n📝 ${desc}`;
          }
        }
        break;
        
      case '/ringkasan':
        if (GROQ_API_KEY) {
          response = askGroqAI('Berikan ringkasan hari ini berdasarkan data tugas dan keuangan saya. Sertakan saran produktivitas.', GROQ_API_KEY);
        } else {
          const todayTasks = getSheetData('tasks');
          const todayPending = todayTasks.filter(t => !t.completed).length;
          const todayDone = todayTasks.filter(t => t.completed).length;
          
          response = `📊 *Ringkasan Hari Ini*\n\n📋 Tugas: ${todayDone} selesai, ${todayPending} pending\n\n💡 _Aktifkan AI untuk ringkasan yang lebih detail!_`;
        }
        break;
        
      case '/ai':
        if (!args) {
          response = '❓ Tulis pertanyaan.\n\nGunakan: /ai [pertanyaan]\nContoh: /ai Bagaimana kondisi keuangan saya?';
        } else if (GROQ_API_KEY) {
          response = askGroqAI(args, GROQ_API_KEY);
        } else {
          response = '❌ AI belum dikonfigurasi.\n\nTambahkan GROQ\\_API\\_KEY di Script Properties.';
        }
        break;
        
      default:
        // Treat as AI chat if not a command
        if (!text.startsWith('/')) {
          if (GROQ_API_KEY) {
            response = askGroqAI(text, GROQ_API_KEY);
          } else {
            response = '❓ Perintah tidak dikenal.\n\nKetik /start untuk melihat daftar perintah.';
          }
        } else {
          response = `❓ Perintah tidak dikenal: ${command}\n\nKetik /start untuk bantuan.`;
        }
    }
    
    sendTelegramMessage(chatId, response, BOT_TOKEN);
    return createJsonResponse({ ok: true });
    
  } catch (error) {
    Logger.log('Telegram error: ' + error.message);
    return createJsonResponse({ error: error.message });
  }
}

function formatNumber(num) {
  return Number(num).toLocaleString('id-ID');
}

function parseNumber(str) {
  // Remove common separators and parse
  return parseFloat(str.replace(/[.,\s]/g, ''));
}

function sendTelegramMessage(chatId, text, botToken) {
  const url = 'https://api.telegram.org/bot' + botToken + '/sendMessage';
  
  try {
    UrlFetchApp.fetch(url, {
      method: 'POST',
      contentType: 'application/json',
      payload: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'Markdown'
      }),
      muteHttpExceptions: true
    });
  } catch (e) {
    Logger.log('Send message error: ' + e.message);
  }
}

function askGroqAI(question, apiKey) {
  try {
    const tasks = getSheetData('tasks');
    const transactions = getSheetData('transactions');
    const projects = getSheetData('projects');
    const goals = getSheetData('goals');
    const habits = getSheetData('habits');
    
    const pendingTasks = tasks.filter(t => !t.completed);
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    
    const today = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
    const todayTx = transactions.filter(t => t.date === today);
    
    const context = `DATA PENGGUNA (${today}):

📋 TUGAS:
- Total: ${tasks.length} tugas
- Selesai: ${tasks.filter(t => t.completed).length}
- Pending: ${pendingTasks.length}
${pendingTasks.slice(0, 5).map(t => `  • ${t.title} (${t.priority})`).join('\n')}

💰 KEUANGAN:
- Total Pemasukan: Rp ${formatNumber(totalIncome)}
- Total Pengeluaran: Rp ${formatNumber(totalExpense)}
- Saldo: Rp ${formatNumber(totalIncome - totalExpense)}
- Transaksi hari ini: ${todayTx.length}

💼 PROYEK BISNIS: ${projects.length} proyek
🎯 GOALS: ${goals.length} target
🔄 KEBIASAAN: ${habits.length} kebiasaan aktif`;
    
    const response = UrlFetchApp.fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      payload: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { 
            role: 'system', 
            content: `Kamu adalah MyLife AI, asisten pribadi yang membantu mengelola kehidupan pengguna.

${context}

Instruksi:
- Jawab dalam Bahasa Indonesia yang ramah
- Gunakan emoji untuk memperjelas
- Berikan saran yang actionable
- Jika ditanya tentang data, gunakan data di atas
- Format jawaban agar mudah dibaca di Telegram (gunakan *bold* dan _italic_)`
          },
          { role: 'user', content: question }
        ],
        max_tokens: 800,
        temperature: 0.7
      }),
      muteHttpExceptions: true
    });
    
    const result = JSON.parse(response.getContentText());
    
    if (result.error) {
      Logger.log('Groq error: ' + JSON.stringify(result.error));
      return '❌ AI error: ' + (result.error.message || 'Unknown error');
    }
    
    return result.choices[0].message.content;
    
  } catch (e) {
    Logger.log('AI error: ' + e.message);
    return '❌ Gagal menghubungi AI: ' + e.message;
  }
}

// ========== SETUP FUNCTIONS ==========

/**
 * Jalankan fungsi ini SEKALI untuk setup webhook Telegram
 */
function setupTelegramWebhook() {
  const props = PropertiesService.getScriptProperties();
  const BOT_TOKEN = props.getProperty('TELEGRAM_BOT_TOKEN');
  
  if (!BOT_TOKEN) {
    Logger.log('❌ ERROR: TELEGRAM_BOT_TOKEN belum diset di Script Properties!');
    Logger.log('Cara: Project Settings > Script Properties > Add > TELEGRAM_BOT_TOKEN');
    return;
  }
  
  const scriptUrl = ScriptApp.getService().getUrl();
  
  const response = UrlFetchApp.fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/setWebhook?url=${encodeURIComponent(scriptUrl)}`,
    { muteHttpExceptions: true }
  );
  
  const result = JSON.parse(response.getContentText());
  
  if (result.ok) {
    Logger.log('✅ Webhook berhasil disetup!');
    Logger.log('🔗 Webhook URL: ' + scriptUrl);
    
    // Get bot info
    const infoRes = UrlFetchApp.fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getMe`);
    const botInfo = JSON.parse(infoRes.getContentText());
    if (botInfo.ok) {
      Logger.log('🤖 Bot: @' + botInfo.result.username);
      Logger.log('📱 Buka: https://t.me/' + botInfo.result.username);
    }
  } else {
    Logger.log('❌ Gagal setup webhook: ' + result.description);
  }
}

/**
 * Jalankan untuk test setup dan lihat URL spreadsheet
 */
function testSetup() {
  const ss = getSpreadsheet();
  
  Logger.log('========================================');
  Logger.log('✅ MyLife Manager Setup Complete!');
  Logger.log('========================================');
  Logger.log('');
  Logger.log('📊 Spreadsheet URL:');
  Logger.log(ss.getUrl());
  Logger.log('');
  Logger.log('🔗 API URL:');
  Logger.log(ScriptApp.getService().getUrl());
  Logger.log('');
  Logger.log('📋 Sheets created:');
  ss.getSheets().forEach(s => Logger.log('   - ' + s.getName()));
  Logger.log('');
  Logger.log('========================================');
  Logger.log('Next steps:');
  Logger.log('1. Copy API URL di atas');
  Logger.log('2. Paste di MyLife Manager > Pengaturan');
  Logger.log('3. Untuk Telegram, jalankan setupTelegramWebhook()');
  Logger.log('========================================');
}

/**
 * Jalankan untuk melihat semua Script Properties
 */
function viewProperties() {
  const props = PropertiesService.getScriptProperties().getProperties();
  Logger.log('Script Properties:');
  for (const key in props) {
    const value = key.includes('TOKEN') || key.includes('KEY') 
      ? props[key].substring(0, 10) + '...' 
      : props[key];
    Logger.log(`  ${key}: ${value}`);
  }
}
