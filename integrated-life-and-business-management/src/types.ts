export interface Task {
  id: string;
  title: string;
  description: string;
  category: 'personal' | 'business' | 'health' | 'education' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  completed: boolean;
  dueDate: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  note: string;
}

export interface BusinessProject {
  id: string;
  name: string;
  description: string;
  status: 'planning' | 'in-progress' | 'completed' | 'on-hold';
  priority: 'low' | 'medium' | 'high';
  deadline: string;
  progress: number;
  tasks: string[];
  revenue: number;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: 'business' | 'personal' | 'health' | 'finance' | 'education';
  targetDate: string;
  progress: number;
  milestones: Milestone[];
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  frequency: 'daily' | 'weekly';
  completedDates: string[];
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  type: 'meeting' | 'personal' | 'deadline' | 'reminder';
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AppConfig {
  googleScriptUrl: string;
  groqApiKey: string;
  telegramBotToken: string;
  spreadsheetId: string;
}

export type ActivePage = 'dashboard' | 'tasks' | 'finance' | 'business' | 'goals' | 'habits' | 'notes' | 'calendar' | 'ai-assistant' | 'settings';

export type SheetName = 'tasks' | 'transactions' | 'projects' | 'goals' | 'notes' | 'habits' | 'events';
