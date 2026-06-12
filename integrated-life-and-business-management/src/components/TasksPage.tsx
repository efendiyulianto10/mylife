import { useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2, Search, Calendar } from 'lucide-react';
import type { Task } from '../types';
import { format } from 'date-fns';

interface Props {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

const priorityColors = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

const priorityLabels = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi', urgent: 'Mendesak' };
const categoryLabels = { personal: '🏠 Pribadi', business: '💼 Bisnis', health: '❤️ Kesehatan', education: '📚 Pendidikan', other: '📌 Lainnya' };

export default function TasksPage({ tasks, addTask, toggleTask, deleteTask }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Task['category']>('personal');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [dueDate, setDueDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const handleAdd = () => {
    if (!title.trim()) return;
    addTask({ title, description, category, priority, dueDate });
    setTitle(''); setDescription(''); setCategory('personal'); setPriority('medium');
    setDueDate(format(new Date(), 'yyyy-MM-dd'));
    setShowForm(false);
  };

  const filtered = tasks
    .filter(t => filterCat === 'all' || t.category === filterCat)
    .filter(t => filterPriority === 'all' || t.priority === filterPriority)
    .filter(t => t.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const pOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return pOrder[a.priority] - pOrder[b.priority];
    });

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tugas Harian</h1>
          <p className="text-gray-500 text-sm mt-1">{completedCount}/{tasks.length} tugas selesai</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          <Plus className="w-4 h-4" /> Tambah Tugas
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-slide-in">
          <h3 className="font-semibold text-gray-800 mb-4">Tugas Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Judul</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Nama tugas..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Deskripsi</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Detail tugas..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Kategori</label>
              <select value={category} onChange={e => setCategory(e.target.value as Task['category'])}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 outline-none text-sm">
                <option value="personal">🏠 Pribadi</option>
                <option value="business">💼 Bisnis</option>
                <option value="health">❤️ Kesehatan</option>
                <option value="education">📚 Pendidikan</option>
                <option value="other">📌 Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Prioritas</label>
              <select value={priority} onChange={e => setPriority(e.target.value as Task['priority'])}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 outline-none text-sm">
                <option value="low">🟢 Rendah</option>
                <option value="medium">🟡 Sedang</option>
                <option value="high">🟠 Tinggi</option>
                <option value="urgent">🔴 Mendesak</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Tanggal</label>
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 outline-none text-sm" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 text-sm font-medium">
              Simpan
            </button>
            <button onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-600 px-5 py-2 rounded-xl hover:bg-gray-200 text-sm">
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari tugas..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-blue-400 outline-none text-sm" />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm">
          <option value="all">Semua Kategori</option>
          <option value="personal">Pribadi</option>
          <option value="business">Bisnis</option>
          <option value="health">Kesehatan</option>
          <option value="education">Pendidikan</option>
          <option value="other">Lainnya</option>
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm">
          <option value="all">Semua Prioritas</option>
          <option value="urgent">Mendesak</option>
          <option value="high">Tinggi</option>
          <option value="medium">Sedang</option>
          <option value="low">Rendah</option>
        </select>
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Belum ada tugas</p>
            <p className="text-sm text-gray-400 mt-1">Mulai tambahkan tugas pertama Anda!</p>
          </div>
        ) : (
          filtered.map(task => (
            <div key={task.id} className={`bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all flex items-start gap-3 ${task.completed ? 'opacity-60' : ''}`}>
              <button onClick={() => toggleTask(task.id)} className="mt-0.5 flex-shrink-0">
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300 hover:text-blue-400" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`font-medium text-sm ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                  {task.title}
                </p>
                {task.description && <p className="text-xs text-gray-400 mt-0.5">{task.description}</p>}
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {categoryLabels[task.category]}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[task.priority]}`}>
                    {priorityLabels[task.priority]}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {task.dueDate}
                  </span>
                </div>
              </div>
              <button onClick={() => deleteTask(task.id)} className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
