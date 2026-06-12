import { useState } from 'react';
import { Plus, Trash2, Flame, Star } from 'lucide-react';
import type { Habit } from '../types';
import { format, subDays } from 'date-fns';

interface Props {
  habits: Habit[];
  addHabit: (h: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) => void;
  toggleHabitDate: (id: string, date: string) => void;
  deleteHabit: (id: string) => void;
}

const emojiOptions = ['💪', '📚', '🏃', '💧', '🧘', '✍️', '🎯', '💤', '🥗', '🎵', '💻', '🙏', '📖', '🚶', '🍎'];

export default function HabitsPage({ habits, addHabit, toggleHabitDate, deleteHabit }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('💪');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    return { date: format(d, 'yyyy-MM-dd'), label: format(d, 'EEE'), dayNum: format(d, 'dd') };
  });

  const handleAdd = () => {
    if (!name.trim()) return;
    addHabit({ name, icon, frequency });
    setName(''); setIcon('💪'); setFrequency('daily');
    setShowForm(false);
  };

  const getStreak = (habit: Habit) => {
    let streak = 0;
    let d = new Date();
    while (true) {
      const ds = format(d, 'yyyy-MM-dd');
      if (habit.completedDates.includes(ds)) {
        streak++;
        d = subDays(d, 1);
      } else {
        break;
      }
    }
    return streak;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kebiasaan Harian</h1>
          <p className="text-gray-500 text-sm mt-1">Bangun kebiasaan positif setiap hari</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm">
          <Plus className="w-4 h-4" /> Tambah Kebiasaan
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-slide-in">
          <h3 className="font-semibold text-gray-800 mb-4">Kebiasaan Baru</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Nama</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama kebiasaan..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Ikon</label>
              <div className="flex flex-wrap gap-2">
                {emojiOptions.map(e => (
                  <button key={e} onClick={() => setIcon(e)}
                    className={`text-2xl p-2 rounded-xl transition-colors ${icon === e ? 'bg-blue-100 ring-2 ring-blue-400' : 'bg-gray-50 hover:bg-gray-100'}`}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Frekuensi</label>
              <div className="flex gap-2">
                <button onClick={() => setFrequency('daily')}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium ${frequency === 'daily' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  Harian
                </button>
                <button onClick={() => setFrequency('weekly')}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium ${frequency === 'weekly' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  Mingguan
                </button>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleAdd} className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 text-sm font-medium">Simpan</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-600 px-5 py-2 rounded-xl hover:bg-gray-200 text-sm">Batal</button>
            </div>
          </div>
        </div>
      )}

      {habits.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
          <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Belum ada kebiasaan</p>
          <p className="text-sm text-gray-400 mt-1">Mulai bangun kebiasaan positif!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map(habit => {
            const streak = getStreak(habit);
            const todayDone = habit.completedDates.includes(todayStr);
            return (
              <div key={habit.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{habit.icon}</span>
                    <div>
                      <h3 className="font-semibold text-gray-800">{habit.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">{habit.frequency === 'daily' ? 'Harian' : 'Mingguan'}</span>
                        {streak > 0 && (
                          <span className="flex items-center gap-1 text-xs text-orange-500 font-medium">
                            <Flame className="w-3 h-3" /> {streak} hari berturut
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleHabitDate(habit.id, todayStr)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                        todayDone ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                      }`}>
                      {todayDone ? '✅ Selesai' : 'Tandai Hari Ini'}
                    </button>
                    <button onClick={() => deleteHabit(habit.id)} className="text-gray-300 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekly Grid */}
                <div className="grid grid-cols-7 gap-2">
                  {last7Days.map(day => {
                    const done = habit.completedDates.includes(day.date);
                    return (
                      <button key={day.date} onClick={() => toggleHabitDate(habit.id, day.date)}
                        className="text-center">
                        <p className="text-xs text-gray-400 mb-1">{day.label}</p>
                        <div className={`w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-sm font-medium transition-all ${
                          done ? 'bg-emerald-500 text-white shadow-sm' :
                          day.date === todayStr ? 'bg-blue-50 text-blue-600 border-2 border-blue-200' :
                          'bg-gray-50 text-gray-400 hover:bg-gray-100'
                        }`}>
                          {day.dayNum}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
