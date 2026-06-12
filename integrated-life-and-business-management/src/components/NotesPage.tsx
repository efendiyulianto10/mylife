import { useState } from 'react';
import { Plus, Trash2, Pin, PinOff, Search, StickyNote, Edit3, X } from 'lucide-react';
import type { Note } from '../types';

interface Props {
  notes: Note[];
  addNote: (n: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'pinned'>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  togglePinNote: (id: string) => void;
}

const noteCategories = ['Umum', 'Bisnis', 'Ide', 'Belanja', 'Penting', 'Jurnal'];
const categoryColors: Record<string, string> = {
  Umum: 'bg-gray-100 text-gray-600',
  Bisnis: 'bg-blue-100 text-blue-600',
  Ide: 'bg-purple-100 text-purple-600',
  Belanja: 'bg-green-100 text-green-600',
  Penting: 'bg-red-100 text-red-600',
  Jurnal: 'bg-amber-100 text-amber-600',
};

export default function NotesPage({ notes, addNote, updateNote, deleteNote, togglePinNote }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Umum');

  const handleAdd = () => {
    if (!title.trim()) return;
    addNote({ title, content, category });
    setTitle(''); setContent(''); setCategory('Umum');
    setShowForm(false);
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
  };

  const saveEdit = () => {
    if (editingId) {
      updateNote(editingId, { title, content, category });
      setEditingId(null);
      setTitle(''); setContent(''); setCategory('Umum');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle(''); setContent(''); setCategory('Umum');
  };

  const sorted = [...notes]
    .filter(n => filterCat === 'all' || n.category === filterCat)
    .filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catatan</h1>
          <p className="text-gray-500 text-sm mt-1">Simpan ide dan catatan penting</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); cancelEdit(); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm">
          <Plus className="w-4 h-4" /> Catatan Baru
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari catatan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-blue-400 outline-none text-sm" />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm">
          <option value="all">Semua Kategori</option>
          {noteCategories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Add/Edit Form */}
      {(showForm || editingId) && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-slide-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">{editingId ? 'Edit Catatan' : 'Catatan Baru'}</h3>
            <button onClick={() => { setShowForm(false); cancelEdit(); }} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-4">
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Judul catatan..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm font-medium" />
            <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Isi catatan..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 outline-none text-sm" rows={5} />
            <select value={category} onChange={e => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm">
              {noteCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex gap-2">
              <button onClick={editingId ? saveEdit : handleAdd}
                className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 text-sm font-medium">
                {editingId ? 'Update' : 'Simpan'}
              </button>
              <button onClick={() => { setShowForm(false); cancelEdit(); }}
                className="bg-gray-100 text-gray-600 px-5 py-2 rounded-xl hover:bg-gray-200 text-sm">Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* Notes Grid */}
      {sorted.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
          <StickyNote className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Belum ada catatan</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map(note => (
            <div key={note.id} className={`bg-white rounded-2xl p-5 shadow-sm border hover:shadow-md transition-shadow ${note.pinned ? 'border-amber-200 ring-1 ring-amber-100' : 'border-gray-100'}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[note.category] || 'bg-gray-100 text-gray-600'}`}>
                    {note.category}
                  </span>
                  {note.pinned && <Pin className="w-3.5 h-3.5 text-amber-500" />}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => togglePinNote(note.id)} className="text-gray-300 hover:text-amber-500 p-1">
                    {note.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => startEdit(note)} className="text-gray-300 hover:text-blue-500 p-1">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteNote(note.id)} className="text-gray-300 hover:text-red-500 p-1">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">{note.title}</h3>
              <p className="text-sm text-gray-500 line-clamp-4 whitespace-pre-wrap">{note.content}</p>
              <p className="text-xs text-gray-300 mt-3">{new Date(note.updatedAt).toLocaleDateString('id-ID')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
