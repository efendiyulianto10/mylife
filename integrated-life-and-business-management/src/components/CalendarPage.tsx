import { useState } from 'react';
import { Plus, Trash2, ChevronLeft, ChevronRight, Clock, Calendar } from 'lucide-react';
import type { Event, Task } from '../types';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

interface Props {
  events: Event[];
  tasks: Task[];
  addEvent: (e: Omit<Event, 'id'>) => void;
  deleteEvent: (id: string) => void;
}

const eventTypeLabels: Record<string, string> = {
  meeting: '🤝 Meeting', personal: '🏠 Pribadi', deadline: '⏰ Deadline', reminder: '🔔 Pengingat'
};

const eventTypeColors: Record<string, string> = {
  meeting: 'bg-blue-500', personal: 'bg-purple-500', deadline: 'bg-red-500', reminder: 'bg-amber-500'
};

export default function CalendarPage({ events, tasks, addEvent, deleteEvent }: Props) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState('09:00');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<Event['type']>('reminder');

  const handleAdd = () => {
    if (!title.trim()) return;
    addEvent({ title, date, time, description, type });
    setTitle(''); setDescription(''); setTime('09:00'); setType('reminder');
    setShowForm(false);
  };

  // Calendar generation
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days: Date[] = [];
  let day = startDate;
  while (day <= endDate) {
    days.push(day);
    day = addDays(day, 1);
  }

  const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  const getEventsForDate = (d: string) => events.filter(e => e.date === d);
  const getTasksForDate = (d: string) => tasks.filter(t => t.dueDate === d);

  const selectedEvents = getEventsForDate(selectedDate);
  const selectedTasks = getTasksForDate(selectedDate);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kalender</h1>
          <p className="text-gray-500 text-sm mt-1">Jadwal dan agenda Anda</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setDate(selectedDate); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm">
          <Plus className="w-4 h-4" /> Tambah Agenda
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-slide-in">
          <h3 className="font-semibold text-gray-800 mb-4">Agenda Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Judul</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Nama agenda..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Tanggal</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Waktu</label>
              <input type="time" value={time} onChange={e => setTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Tipe</label>
              <select value={type} onChange={e => setType(e.target.value as Event['type'])}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm">
                <option value="meeting">Meeting</option>
                <option value="personal">Pribadi</option>
                <option value="deadline">Deadline</option>
                <option value="reminder">Pengingat</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Deskripsi</label>
              <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Keterangan..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 text-sm font-medium">Simpan</button>
            <button onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-600 px-5 py-2 rounded-xl hover:bg-gray-200 text-sm">Batal</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-gray-100 rounded-xl">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <h3 className="font-semibold text-gray-800">
              {format(currentMonth, 'MMMM yyyy', { locale: localeId })}
            </h3>
            <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-gray-100 rounded-xl">
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(d => (
              <div key={d} className="text-center text-xs font-medium text-gray-400 py-2">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((d, i) => {
              const ds = format(d, 'yyyy-MM-dd');
              const isCurrentMonth = isSameMonth(d, currentMonth);
              const isToday = isSameDay(d, new Date());
              const isSelected = ds === selectedDate;
              const hasEvents = getEventsForDate(ds).length > 0;
              const hasTasks = getTasksForDate(ds).length > 0;

              return (
                <button key={i} onClick={() => setSelectedDate(ds)}
                  className={`relative p-2 rounded-xl text-sm transition-all ${
                    !isCurrentMonth ? 'text-gray-300' :
                    isSelected ? 'bg-blue-600 text-white shadow-sm' :
                    isToday ? 'bg-blue-50 text-blue-600 font-semibold' :
                    'text-gray-700 hover:bg-gray-50'
                  }`}>
                  {format(d, 'd')}
                  {(hasEvents || hasTasks) && (
                    <div className="flex gap-0.5 justify-center mt-0.5">
                      {hasEvents && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-400'}`} />}
                      {hasTasks && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white/70' : 'bg-amber-400'}`} />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-1">
            {format(new Date(selectedDate + 'T00:00:00'), 'dd MMMM yyyy', { locale: localeId })}
          </h3>
          <p className="text-xs text-gray-400 mb-4">{selectedEvents.length} agenda, {selectedTasks.length} tugas</p>

          {selectedEvents.length === 0 && selectedTasks.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Tidak ada jadwal</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedEvents.map(evt => (
                <div key={evt.id} className="p-3 rounded-xl bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2">
                      <div className={`w-2 h-2 rounded-full mt-1.5 ${eventTypeColors[evt.type]}`} />
                      <div>
                        <p className="text-sm font-medium text-gray-700">{evt.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {evt.time}
                          </span>
                          <span className="text-xs text-gray-400">{eventTypeLabels[evt.type]}</span>
                        </div>
                        {evt.description && <p className="text-xs text-gray-400 mt-1">{evt.description}</p>}
                      </div>
                    </div>
                    <button onClick={() => deleteEvent(evt.id)} className="text-gray-300 hover:text-red-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {selectedTasks.length > 0 && (
                <>
                  <p className="text-xs font-medium text-gray-500 mt-2">📋 Tugas</p>
                  {selectedTasks.map(task => (
                    <div key={task.id} className="flex items-center gap-2 p-2 rounded-lg bg-amber-50">
                      <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                      <span className={`text-sm ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                        {task.title}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
