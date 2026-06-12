import { useState } from 'react';
import { Plus, Trash2, Target, CheckCircle2, Circle } from 'lucide-react';
import type { Goal } from '../types';

interface Props {
  goals: Goal[];
  addGoal: (g: Omit<Goal, 'id' | 'createdAt' | 'milestones'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addMilestone: (goalId: string, title: string) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
}

const categoryLabels: Record<string, string> = {
  business: '💼 Bisnis', personal: '🏠 Pribadi', health: '❤️ Kesehatan',
  finance: '💰 Keuangan', education: '📚 Pendidikan'
};

const categoryColors: Record<string, string> = {
  business: 'bg-purple-100 text-purple-700', personal: 'bg-blue-100 text-blue-700',
  health: 'bg-red-100 text-red-700', finance: 'bg-emerald-100 text-emerald-700',
  education: 'bg-amber-100 text-amber-700'
};

export default function GoalsPage({ goals, addGoal, deleteGoal, addMilestone, toggleMilestone }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Goal['category']>('personal');
  const [targetDate, setTargetDate] = useState('');
  const [progress, setProgress] = useState('0');

  const handleAdd = () => {
    if (!title.trim()) return;
    addGoal({ title, description, category, targetDate, progress: parseInt(progress) || 0 });
    setTitle(''); setDescription(''); setCategory('personal'); setTargetDate(''); setProgress('0');
    setShowForm(false);
  };

  const handleAddMilestone = (goalId: string) => {
    const text = milestoneInputs[goalId]?.trim();
    if (!text) return;
    addMilestone(goalId, text);
    setMilestoneInputs(prev => ({ ...prev, [goalId]: '' }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Goals & Target</h1>
          <p className="text-gray-500 text-sm mt-1">Tetapkan dan lacak target hidup Anda</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm">
          <Plus className="w-4 h-4" /> Tambah Goal
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-slide-in">
          <h3 className="font-semibold text-gray-800 mb-4">Goal Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Judul Goal</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Target yang ingin dicapai..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Deskripsi</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Detail goal..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 outline-none text-sm" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Kategori</label>
              <select value={category} onChange={e => setCategory(e.target.value as Goal['category'])}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm">
                <option value="personal">Pribadi</option>
                <option value="business">Bisnis</option>
                <option value="health">Kesehatan</option>
                <option value="finance">Keuangan</option>
                <option value="education">Pendidikan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Target Tanggal</label>
              <input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 text-sm font-medium">Simpan</button>
            <button onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-600 px-5 py-2 rounded-xl hover:bg-gray-200 text-sm">Batal</button>
          </div>
        </div>
      )}

      {goals.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Belum ada goal</p>
          <p className="text-sm text-gray-400 mt-1">Mulai tetapkan target hidup Anda!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {goals.map(goal => (
            <div key={goal.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-800">{goal.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[goal.category]}`}>
                      {categoryLabels[goal.category]}
                    </span>
                  </div>
                  {goal.description && <p className="text-sm text-gray-500">{goal.description}</p>}
                  {goal.targetDate && <p className="text-xs text-gray-400 mt-1">🎯 Target: {goal.targetDate}</p>}
                </div>
                <button onClick={() => deleteGoal(goal.id)} className="text-gray-300 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span className="font-medium">{goal.progress}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full transition-all ${
                    goal.progress >= 100 ? 'bg-emerald-500' : goal.progress >= 50 ? 'bg-blue-500' : 'bg-amber-500'
                  }`} style={{ width: `${Math.min(goal.progress, 100)}%` }} />
                </div>
              </div>

              {/* Milestones */}
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2">Milestones</p>
                <div className="space-y-1.5 mb-3">
                  {goal.milestones.map(m => (
                    <div key={m.id} onClick={() => toggleMilestone(goal.id, m.id)}
                      className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1.5 rounded-lg">
                      {m.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-gray-300 flex-shrink-0" />
                      )}
                      <span className={`text-sm ${m.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>{m.title}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={milestoneInputs[goal.id] || ''}
                    onChange={e => setMilestoneInputs(prev => ({ ...prev, [goal.id]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleAddMilestone(goal.id)}
                    placeholder="Tambah milestone..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm"
                  />
                  <button onClick={() => handleAddMilestone(goal.id)}
                    className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 text-sm">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
