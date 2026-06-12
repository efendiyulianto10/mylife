import {
  CheckCircle2, Circle, Target, Briefcase,
  ListTodo, Wallet, Calendar, Star, ArrowUpRight, ArrowDownRight, Clock
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import type { Task, Transaction, BusinessProject, Goal, Habit } from '../types';
import { format, subDays } from 'date-fns';

interface Props {
  tasks: Task[];
  transactions: Transaction[];
  projects: BusinessProject[];
  goals: Goal[];
  habits: Habit[];
  toggleTask: (id: string) => void;
  onNavigate: (page: string) => void;
}

export default function Dashboard({ tasks, transactions, projects, goals, habits, toggleTask, onNavigate }: Props) {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayTasks = tasks.filter(t => t.dueDate === todayStr);
  const completedToday = todayTasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed).length;

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const activeProjects = projects.filter(p => p.status === 'in-progress').length;
  const avgGoalProgress = goals.length > 0 ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0;

  // Chart data - last 7 days
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const income = transactions.filter(t => t.type === 'income' && t.date === dateStr).reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense' && t.date === dateStr).reduce((s, t) => s + t.amount, 0);
    return { name: format(date, 'dd MMM'), income, expense };
  });

  const todayHabits = habits.filter(h => h.frequency === 'daily');
  const completedHabits = todayHabits.filter(h => h.completedDates.includes(todayStr)).length;

  const statCards = [
    { label: 'Tugas Pending', value: pendingTasks, icon: ListTodo, color: 'bg-blue-500', lightBg: 'bg-blue-50', textColor: 'text-blue-600' },
    { label: 'Saldo Keuangan', value: `Rp ${balance.toLocaleString('id-ID')}`, icon: Wallet, color: 'bg-emerald-500', lightBg: 'bg-emerald-50', textColor: 'text-emerald-600' },
    { label: 'Proyek Aktif', value: activeProjects, icon: Briefcase, color: 'bg-purple-500', lightBg: 'bg-purple-50', textColor: 'text-purple-600' },
    { label: 'Progress Goals', value: `${avgGoalProgress}%`, icon: Target, color: 'bg-amber-500', lightBg: 'bg-amber-50', textColor: 'text-amber-600' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Selamat datang! Berikut ringkasan hari ini 📊</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">{format(new Date(), 'EEEE')}</p>
          <p className="text-lg font-semibold text-gray-800">{format(new Date(), 'dd MMMM yyyy')}</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className={`${card.lightBg} p-2.5 rounded-xl`}>
                <card.icon className={`w-5 h-5 ${card.textColor}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Financial Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Keuangan 7 Hari Terakhir</h3>
            <button onClick={() => onNavigate('finance')} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
              Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex gap-4 mb-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
              <span className="text-xs text-gray-500">Pemasukan</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <span className="text-xs text-gray-500">Pengeluaran</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              />
              <Area type="monotone" dataKey="income" stroke="#34d399" fill="url(#incomeGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="expense" stroke="#f87171" fill="url(#expenseGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Today's Tasks */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Tugas Hari Ini</h3>
            <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
              {completedToday}/{todayTasks.length}
            </span>
          </div>
          {todayTasks.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Tidak ada tugas hari ini</p>
              <button onClick={() => onNavigate('tasks')} className="text-sm text-blue-600 mt-2 hover:underline">
                + Tambah Tugas
              </button>
            </div>
          ) : (
            <div className="space-y-2 max-h-[220px] overflow-y-auto">
              {todayTasks.slice(0, 6).map(task => (
                <div
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
                  )}
                  <span className={`text-sm flex-1 ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {task.title}
                  </span>
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    task.priority === 'urgent' ? 'bg-red-500' :
                    task.priority === 'high' ? 'bg-orange-500' :
                    task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                  }`} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Transaksi Terbaru</h3>
            <button onClick={() => onNavigate('finance')} className="text-sm text-blue-600 hover:text-blue-800">
              Semua
            </button>
          </div>
          {transactions.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Belum ada transaksi</p>
          ) : (
            <div className="space-y-3">
              {transactions.slice(-5).reverse().map(tx => (
                <div key={tx.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${tx.type === 'income' ? 'bg-emerald-50' : 'bg-red-50'}`}>
                      {tx.type === 'income' ? (
                        <ArrowUpRight className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">{tx.title}</p>
                      <p className="text-xs text-gray-400">{tx.category}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {tx.type === 'income' ? '+' : '-'}Rp {tx.amount.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Projects */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Proyek Bisnis</h3>
            <button onClick={() => onNavigate('business')} className="text-sm text-blue-600 hover:text-blue-800">
              Semua
            </button>
          </div>
          {projects.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Belum ada proyek</p>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 4).map(proj => (
                <div key={proj.id} className="p-3 rounded-xl bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-700">{proj.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      proj.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                      proj.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                      proj.status === 'on-hold' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {proj.status === 'in-progress' ? 'Berjalan' :
                       proj.status === 'completed' ? 'Selesai' :
                       proj.status === 'on-hold' ? 'Ditunda' : 'Rencana'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${proj.progress}%` }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{proj.progress}% selesai</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Habits */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Kebiasaan Hari Ini</h3>
            <span className="text-xs bg-purple-50 text-purple-600 px-2 py-1 rounded-full font-medium">
              {completedHabits}/{todayHabits.length}
            </span>
          </div>
          {todayHabits.length === 0 ? (
            <div className="text-center py-6">
              <Star className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Belum ada kebiasaan</p>
              <button onClick={() => onNavigate('habits')} className="text-sm text-blue-600 mt-2 hover:underline">
                + Tambah Kebiasaan
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {todayHabits.slice(0, 6).map(habit => (
                <div key={habit.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50">
                  <span className="text-lg">{habit.icon}</span>
                  <span className="text-sm text-gray-700 flex-1">{habit.name}</span>
                  {habit.completedDates.includes(todayStr) ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <Clock className="w-5 h-5 text-gray-300" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
