// Groq AI Service - Free & Fast LLM using Llama/Mixtral
import type { Task, Transaction, BusinessProject, Goal, Habit, AIMessage } from '../types';

class GroqAIService {
  private apiKey: string = '';
  private model: string = 'llama-3.3-70b-versatile'; // Best free model on Groq

  setApiKey(key: string) {
    this.apiKey = key;
    localStorage.setItem('mlm_groq_api_key', key);
  }

  getApiKey(): string {
    if (!this.apiKey) {
      this.apiKey = localStorage.getItem('mlm_groq_api_key') || '';
    }
    return this.apiKey;
  }

  isConfigured(): boolean {
    return !!this.getApiKey();
  }

  private async chat(messages: { role: string; content: string }[]): Promise<string> {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getApiKey()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        max_tokens: 2048,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'AI request failed');
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }

  // Personal AI Assistant
  async askAssistant(
    question: string,
    context: {
      tasks: Task[];
      transactions: Transaction[];
      projects: BusinessProject[];
      goals: Goal[];
      habits: Habit[];
    },
    history: AIMessage[] = []
  ): Promise<string> {
    const systemPrompt = `Kamu adalah asisten pribadi AI bernama "MyLife AI" yang membantu mengelola kehidupan pengguna.
Kamu memiliki akses ke data berikut:

📋 TUGAS (${context.tasks.length} tugas):
${context.tasks.slice(0, 10).map(t => `- [${t.completed ? '✓' : ' '}] ${t.title} (${t.priority}, ${t.dueDate})`).join('\n')}
${context.tasks.length > 10 ? `... dan ${context.tasks.length - 10} tugas lainnya` : ''}

💰 KEUANGAN (${context.transactions.length} transaksi):
- Total Pemasukan: Rp ${context.transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0).toLocaleString('id-ID')}
- Total Pengeluaran: Rp ${context.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0).toLocaleString('id-ID')}
- Transaksi terakhir: ${context.transactions.slice(-5).map(t => `${t.title}: ${t.type === 'income' ? '+' : '-'}Rp ${t.amount.toLocaleString('id-ID')}`).join(', ')}

💼 PROYEK BISNIS (${context.projects.length} proyek):
${context.projects.map(p => `- ${p.name}: ${p.status} (${p.progress}%)`).join('\n')}

🎯 GOALS (${context.goals.length} target):
${context.goals.map(g => `- ${g.title}: ${g.progress}%`).join('\n')}

🔄 KEBIASAAN (${context.habits.length} kebiasaan):
${context.habits.map(h => `- ${h.icon} ${h.name}`).join('\n')}

Tugas kamu:
1. Jawab pertanyaan tentang data pengguna
2. Berikan saran produktivitas dan keuangan
3. Bantu analisis dan perencanaan
4. Ingatkan tentang deadline dan prioritas
5. Berikan motivasi dan tips

Gunakan bahasa Indonesia yang ramah dan helpful. Gunakan emoji untuk memperjelas.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: question },
    ];

    return this.chat(messages);
  }

  // Smart Suggestions
  async getDailySummary(context: {
    tasks: Task[];
    transactions: Transaction[];
    habits: Habit[];
  }): Promise<string> {
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = context.tasks.filter(t => t.dueDate === today);
    const pendingTasks = context.tasks.filter(t => !t.completed);
    const todayExpenses = context.transactions
      .filter(t => t.type === 'expense' && t.date === today)
      .reduce((s, t) => s + t.amount, 0);

    const prompt = `Berikan ringkasan singkat dan motivasi untuk hari ini berdasarkan data:
- ${todayTasks.length} tugas hari ini, ${todayTasks.filter(t => t.completed).length} selesai
- ${pendingTasks.length} tugas pending total
- Pengeluaran hari ini: Rp ${todayExpenses.toLocaleString('id-ID')}
- ${context.habits.length} kebiasaan untuk dilacak

Berikan dalam 2-3 kalimat singkat dengan emoji. Fokus pada motivasi dan prioritas.`;

    return this.chat([
      { role: 'system', content: 'Kamu adalah asisten produktivitas yang memberikan ringkasan singkat dan motivasi.' },
      { role: 'user', content: prompt },
    ]);
  }

  // Financial Analysis
  async analyzeFinances(transactions: Transaction[]): Promise<string> {
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    
    const expenseByCategory: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    });

    const prompt = `Analisis keuangan:
- Total Pemasukan: Rp ${totalIncome.toLocaleString('id-ID')}
- Total Pengeluaran: Rp ${totalExpense.toLocaleString('id-ID')}
- Saldo: Rp ${(totalIncome - totalExpense).toLocaleString('id-ID')}
- Pengeluaran per kategori: ${JSON.stringify(expenseByCategory)}

Berikan analisis singkat (3-4 poin) dan saran pengelolaan keuangan.`;

    return this.chat([
      { role: 'system', content: 'Kamu adalah konsultan keuangan pribadi yang memberikan saran praktis dalam bahasa Indonesia.' },
      { role: 'user', content: prompt },
    ]);
  }

  // Task Prioritization
  async suggestPriorities(tasks: Task[]): Promise<string> {
    const pending = tasks.filter(t => !t.completed);
    
    const prompt = `Bantu prioritaskan tugas-tugas ini:
${pending.map(t => `- ${t.title} (prioritas: ${t.priority}, deadline: ${t.dueDate}, kategori: ${t.category})`).join('\n')}

Berikan urutan prioritas dan alasannya dalam format singkat.`;

    return this.chat([
      { role: 'system', content: 'Kamu adalah productivity coach yang membantu memprioritaskan tugas.' },
      { role: 'user', content: prompt },
    ]);
  }
}

export const groqAI = new GroqAIService();
