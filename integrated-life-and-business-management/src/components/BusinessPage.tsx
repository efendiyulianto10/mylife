import { useState } from 'react';
import { Plus, Trash2, Briefcase, ChevronDown, ChevronUp } from 'lucide-react';
import type { BusinessProject } from '../types';

interface Props {
  projects: BusinessProject[];
  addProject: (p: Omit<BusinessProject, 'id' | 'createdAt' | 'tasks'>) => void;
  updateProject: (id: string, updates: Partial<BusinessProject>) => void;
  deleteProject: (id: string) => void;
}

const statusLabels: Record<string, string> = {
  planning: '📋 Perencanaan',
  'in-progress': '🔄 Berjalan',
  completed: '✅ Selesai',
  'on-hold': '⏸️ Ditunda',
};

const statusColors: Record<string, string> = {
  planning: 'bg-gray-100 text-gray-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  'on-hold': 'bg-yellow-100 text-yellow-700',
};

export default function BusinessPage({ projects, addProject, updateProject, deleteProject }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<BusinessProject['status']>('planning');
  const [priority, setPriority] = useState<BusinessProject['priority']>('medium');
  const [deadline, setDeadline] = useState('');
  const [revenue, setRevenue] = useState('');
  const [progress, setProgress] = useState('0');

  const handleAdd = () => {
    if (!name.trim()) return;
    addProject({ name, description, status, priority, deadline, revenue: parseFloat(revenue) || 0, progress: parseInt(progress) || 0 });
    setName(''); setDescription(''); setStatus('planning'); setPriority('medium');
    setDeadline(''); setRevenue(''); setProgress('0');
    setShowForm(false);
  };

  const totalRevenue = projects.reduce((s, p) => s + p.revenue, 0);
  const activeCount = projects.filter(p => p.status === 'in-progress').length;
  const completedCount = projects.filter(p => p.status === 'completed').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Proyek Bisnis</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola proyek dan bisnis Anda</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm">
          <Plus className="w-4 h-4" /> Tambah Proyek
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Total Proyek</p>
          <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Proyek Aktif / Selesai</p>
          <p className="text-2xl font-bold text-gray-900">{activeCount} / {completedCount}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
          <p className="text-2xl font-bold text-emerald-600">Rp {totalRevenue.toLocaleString('id-ID')}</p>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-slide-in">
          <h3 className="font-semibold text-gray-800 mb-4">Proyek Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Nama Proyek</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama proyek..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Deskripsi</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Deskripsi proyek..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 outline-none text-sm" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value as BusinessProject['status'])}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm">
                <option value="planning">Perencanaan</option>
                <option value="in-progress">Berjalan</option>
                <option value="on-hold">Ditunda</option>
                <option value="completed">Selesai</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Prioritas</label>
              <select value={priority} onChange={e => setPriority(e.target.value as BusinessProject['priority'])}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm">
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Deadline</label>
              <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Revenue (Rp)</label>
              <input type="number" value={revenue} onChange={e => setRevenue(e.target.value)} placeholder="0"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Progress (%)</label>
              <input type="number" min="0" max="100" value={progress} onChange={e => setProgress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 text-sm font-medium">Simpan</button>
            <button onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-600 px-5 py-2 rounded-xl hover:bg-gray-200 text-sm">Batal</button>
          </div>
        </div>
      )}

      {/* Project List */}
      <div className="space-y-3">
        {projects.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Belum ada proyek bisnis</p>
          </div>
        ) : (
          projects.map(proj => (
            <div key={proj.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-800">{proj.name}</h3>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${statusColors[proj.status]}`}>
                        {statusLabels[proj.status]}
                      </span>
                    </div>
                    {proj.description && <p className="text-sm text-gray-500 mb-3">{proj.description}</p>}
                    <div className="flex flex-wrap gap-4 text-sm">
                      {proj.deadline && <span className="text-gray-400">📅 Deadline: {proj.deadline}</span>}
                      <span className="text-emerald-600 font-medium">💰 Rp {proj.revenue.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setExpandedId(expandedId === proj.id ? null : proj.id)} className="text-gray-400 hover:text-gray-600">
                      {expandedId === proj.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                    <button onClick={() => deleteProject(proj.id)} className="text-gray-300 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                    <span>Progress</span>
                    <span>{proj.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full transition-all" style={{ width: `${proj.progress}%` }} />
                  </div>
                </div>
              </div>

              {expandedId === proj.id && (
                <div className="border-t border-gray-100 p-5 bg-gray-50 animate-slide-in">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Update Proyek</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <select value={proj.status} onChange={e => updateProject(proj.id, { status: e.target.value as BusinessProject['status'] })}
                      className="px-3 py-2 rounded-lg border border-gray-200 text-sm">
                      <option value="planning">Perencanaan</option>
                      <option value="in-progress">Berjalan</option>
                      <option value="on-hold">Ditunda</option>
                      <option value="completed">Selesai</option>
                    </select>
                    <input type="number" min="0" max="100" value={proj.progress} placeholder="Progress %"
                      onChange={e => updateProject(proj.id, { progress: parseInt(e.target.value) || 0 })}
                      className="px-3 py-2 rounded-lg border border-gray-200 text-sm" />
                    <input type="number" value={proj.revenue} placeholder="Revenue"
                      onChange={e => updateProject(proj.id, { revenue: parseFloat(e.target.value) || 0 })}
                      className="px-3 py-2 rounded-lg border border-gray-200 text-sm" />
                    <input type="date" value={proj.deadline}
                      onChange={e => updateProject(proj.id, { deadline: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-gray-200 text-sm" />
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
