import { useState, useEffect, useCallback } from 'react';
import type { Task, Transaction, BusinessProject, Goal, Note, Habit, Event } from './types';
import { googleSheets } from './services/googleSheets';

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function useStore() {
  const [tasks, setTasks] = useState<Task[]>(() => loadFromStorage('mlm_tasks', []));
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadFromStorage('mlm_transactions', []));
  const [projects, setProjects] = useState<BusinessProject[]>(() => loadFromStorage('mlm_projects', []));
  const [goals, setGoals] = useState<Goal[]>(() => loadFromStorage('mlm_goals', []));
  const [notes, setNotes] = useState<Note[]>(() => loadFromStorage('mlm_notes', []));
  const [habits, setHabits] = useState<Habit[]>(() => loadFromStorage('mlm_habits', []));
  const [events, setEvents] = useState<Event[]>(() => loadFromStorage('mlm_events', []));
  const [lastSync, setLastSync] = useState<string | null>(() => localStorage.getItem('mlm_last_sync'));

  // Save to localStorage
  useEffect(() => saveToStorage('mlm_tasks', tasks), [tasks]);
  useEffect(() => saveToStorage('mlm_transactions', transactions), [transactions]);
  useEffect(() => saveToStorage('mlm_projects', projects), [projects]);
  useEffect(() => saveToStorage('mlm_goals', goals), [goals]);
  useEffect(() => saveToStorage('mlm_notes', notes), [notes]);
  useEffect(() => saveToStorage('mlm_habits', habits), [habits]);
  useEffect(() => saveToStorage('mlm_events', events), [events]);

  const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

  // Sync to Google Sheets
  const syncToGoogleSheets = useCallback(async () => {
    if (!googleSheets.isConfigured()) return false;
    
    try {
      await googleSheets.syncAllData({
        tasks, transactions, projects, goals, notes, habits, events
      });
      const now = new Date().toISOString();
      setLastSync(now);
      localStorage.setItem('mlm_last_sync', now);
      return true;
    } catch (error) {
      console.error('Sync failed:', error);
      return false;
    }
  }, [tasks, transactions, projects, goals, notes, habits, events]);

  // Load from Google Sheets
  const loadFromGoogleSheets = useCallback(async () => {
    if (!googleSheets.isConfigured()) return false;

    try {
      const [
        sheetTasks,
        sheetTransactions,
        sheetProjects,
        sheetGoals,
        sheetNotes,
        sheetHabits,
        sheetEvents
      ] = await Promise.all([
        googleSheets.getData('tasks'),
        googleSheets.getData('transactions'),
        googleSheets.getData('projects'),
        googleSheets.getData('goals'),
        googleSheets.getData('notes'),
        googleSheets.getData('habits'),
        googleSheets.getData('events'),
      ]);

      if (sheetTasks.length) setTasks(sheetTasks as Task[]);
      if (sheetTransactions.length) setTransactions(sheetTransactions as Transaction[]);
      if (sheetProjects.length) setProjects(sheetProjects as BusinessProject[]);
      if (sheetGoals.length) setGoals(sheetGoals as Goal[]);
      if (sheetNotes.length) setNotes(sheetNotes as Note[]);
      if (sheetHabits.length) setHabits(sheetHabits as Habit[]);
      if (sheetEvents.length) setEvents(sheetEvents as Event[]);

      return true;
    } catch (error) {
      console.error('Load from sheets failed:', error);
      return false;
    }
  }, []);

  // Tasks
  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask = { ...task, id: genId(), createdAt: new Date().toISOString(), completed: false };
    setTasks(prev => [...prev, newTask]);
    googleSheets.addRow('tasks', newTask);
  }, []);
  
  const toggleTask = useCallback((id: string) => {
    setTasks(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
      const task = updated.find(t => t.id === id);
      if (task) googleSheets.updateRow('tasks', id, { completed: task.completed });
      return updated;
    });
  }, []);
  
  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    googleSheets.deleteRow('tasks', id);
  }, []);

  // Transactions
  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    const newTx = { ...tx, id: genId() };
    setTransactions(prev => [...prev, newTx]);
    googleSheets.addRow('transactions', newTx);
  }, []);
  
  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    googleSheets.deleteRow('transactions', id);
  }, []);

  // Projects
  const addProject = useCallback((project: Omit<BusinessProject, 'id' | 'createdAt' | 'tasks'>) => {
    const newProject = { ...project, id: genId(), createdAt: new Date().toISOString(), tasks: [] };
    setProjects(prev => [...prev, newProject]);
    googleSheets.addRow('projects', newProject);
  }, []);
  
  const updateProject = useCallback((id: string, updates: Partial<BusinessProject>) => {
    setProjects(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, ...updates } : p);
      googleSheets.updateRow('projects', id, updates);
      return updated;
    });
  }, []);
  
  const deleteProject = useCallback((id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    googleSheets.deleteRow('projects', id);
  }, []);

  // Goals
  const addGoal = useCallback((goal: Omit<Goal, 'id' | 'createdAt' | 'milestones'>) => {
    const newGoal = { ...goal, id: genId(), createdAt: new Date().toISOString(), milestones: [] };
    setGoals(prev => [...prev, newGoal]);
    googleSheets.addRow('goals', newGoal);
  }, []);
  
  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => {
    setGoals(prev => {
      const updated = prev.map(g => g.id === id ? { ...g, ...updates } : g);
      const goal = updated.find(g => g.id === id);
      if (goal) googleSheets.updateRow('goals', id, updates);
      return updated;
    });
  }, []);
  
  const deleteGoal = useCallback((id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
    googleSheets.deleteRow('goals', id);
  }, []);
  
  const addMilestone = useCallback((goalId: string, title: string) => {
    setGoals(prev => {
      const updated = prev.map(g => g.id === goalId ? {
        ...g, milestones: [...g.milestones, { id: genId(), title, completed: false }]
      } : g);
      const goal = updated.find(g => g.id === goalId);
      if (goal) googleSheets.updateRow('goals', goalId, { milestones: goal.milestones });
      return updated;
    });
  }, []);
  
  const toggleMilestone = useCallback((goalId: string, milestoneId: string) => {
    setGoals(prev => prev.map(g => {
      if (g.id !== goalId) return g;
      const milestones = g.milestones.map(m => m.id === milestoneId ? { ...m, completed: !m.completed } : m);
      const completed = milestones.filter(m => m.completed).length;
      const progress = milestones.length > 0 ? Math.round((completed / milestones.length) * 100) : 0;
      googleSheets.updateRow('goals', goalId, { milestones, progress });
      return { ...g, milestones, progress };
    }));
  }, []);

  // Notes
  const addNote = useCallback((note: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'pinned'>) => {
    const now = new Date().toISOString();
    const newNote = { ...note, id: genId(), createdAt: now, updatedAt: now, pinned: false };
    setNotes(prev => [...prev, newNote]);
    googleSheets.addRow('notes', newNote);
  }, []);
  
  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    const updatedAt = new Date().toISOString();
    setNotes(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, ...updates, updatedAt } : n);
      googleSheets.updateRow('notes', id, { ...updates, updatedAt });
      return updated;
    });
  }, []);
  
  const deleteNote = useCallback((id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    googleSheets.deleteRow('notes', id);
  }, []);
  
  const togglePinNote = useCallback((id: string) => {
    setNotes(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n);
      const note = updated.find(n => n.id === id);
      if (note) googleSheets.updateRow('notes', id, { pinned: note.pinned });
      return updated;
    });
  }, []);

  // Habits
  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) => {
    const newHabit = { ...habit, id: genId(), createdAt: new Date().toISOString(), completedDates: [] };
    setHabits(prev => [...prev, newHabit]);
    googleSheets.addRow('habits', newHabit);
  }, []);
  
  const toggleHabitDate = useCallback((id: string, date: string) => {
    setHabits(prev => {
      const updated = prev.map(h => {
        if (h.id !== id) return h;
        const dates = h.completedDates.includes(date)
          ? h.completedDates.filter(d => d !== date)
          : [...h.completedDates, date];
        return { ...h, completedDates: dates };
      });
      const habit = updated.find(h => h.id === id);
      if (habit) googleSheets.updateRow('habits', id, { completedDates: habit.completedDates });
      return updated;
    });
  }, []);
  
  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    googleSheets.deleteRow('habits', id);
  }, []);

  // Events
  const addEvent = useCallback((event: Omit<Event, 'id'>) => {
    const newEvent = { ...event, id: genId() };
    setEvents(prev => [...prev, newEvent]);
    googleSheets.addRow('events', newEvent);
  }, []);
  
  const deleteEvent = useCallback((id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    googleSheets.deleteRow('events', id);
  }, []);

  return {
    tasks, addTask, toggleTask, deleteTask,
    transactions, addTransaction, deleteTransaction,
    projects, addProject, updateProject, deleteProject,
    goals, addGoal, updateGoal, deleteGoal, addMilestone, toggleMilestone,
    notes, addNote, updateNote, deleteNote, togglePinNote,
    habits, addHabit, toggleHabitDate, deleteHabit,
    events, addEvent, deleteEvent,
    syncToGoogleSheets, loadFromGoogleSheets, lastSync,
  };
}
