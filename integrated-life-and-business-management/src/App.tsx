import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TasksPage from './components/TasksPage';
import FinancePage from './components/FinancePage';
import BusinessPage from './components/BusinessPage';
import GoalsPage from './components/GoalsPage';
import HabitsPage from './components/HabitsPage';
import NotesPage from './components/NotesPage';
import CalendarPage from './components/CalendarPage';
import AIAssistantPage from './components/AIAssistantPage';
import SettingsPage from './components/SettingsPage';
import { useStore } from './useStore';
import type { ActivePage } from './types';

function App() {
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const store = useStore();

  const handleNavigate = (page: string) => {
    setActivePage(page as ActivePage);
  };

  const handleSync = async () => {
    await store.syncToGoogleSheets();
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <Dashboard
            tasks={store.tasks}
            transactions={store.transactions}
            projects={store.projects}
            goals={store.goals}
            habits={store.habits}
            toggleTask={store.toggleTask}
            onNavigate={handleNavigate}
          />
        );
      case 'tasks':
        return (
          <TasksPage
            tasks={store.tasks}
            addTask={store.addTask}
            toggleTask={store.toggleTask}
            deleteTask={store.deleteTask}
          />
        );
      case 'finance':
        return (
          <FinancePage
            transactions={store.transactions}
            addTransaction={store.addTransaction}
            deleteTransaction={store.deleteTransaction}
          />
        );
      case 'business':
        return (
          <BusinessPage
            projects={store.projects}
            addProject={store.addProject}
            updateProject={store.updateProject}
            deleteProject={store.deleteProject}
          />
        );
      case 'goals':
        return (
          <GoalsPage
            goals={store.goals}
            addGoal={store.addGoal}
            updateGoal={store.updateGoal}
            deleteGoal={store.deleteGoal}
            addMilestone={store.addMilestone}
            toggleMilestone={store.toggleMilestone}
          />
        );
      case 'habits':
        return (
          <HabitsPage
            habits={store.habits}
            addHabit={store.addHabit}
            toggleHabitDate={store.toggleHabitDate}
            deleteHabit={store.deleteHabit}
          />
        );
      case 'notes':
        return (
          <NotesPage
            notes={store.notes}
            addNote={store.addNote}
            updateNote={store.updateNote}
            deleteNote={store.deleteNote}
            togglePinNote={store.togglePinNote}
          />
        );
      case 'calendar':
        return (
          <CalendarPage
            events={store.events}
            tasks={store.tasks}
            addEvent={store.addEvent}
            deleteEvent={store.deleteEvent}
          />
        );
      case 'ai-assistant':
        return (
          <AIAssistantPage
            tasks={store.tasks}
            transactions={store.transactions}
            projects={store.projects}
            goals={store.goals}
            habits={store.habits}
            onNavigate={handleNavigate}
          />
        );
      case 'settings':
        return (
          <SettingsPage onSync={handleSync} />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <Sidebar
        activePage={activePage}
        onNavigate={(page) => { setActivePage(page); setSidebarOpen(false); }}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        lastSync={store.lastSync}
      />

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        <div className="p-4 md:p-6 lg:p-8 pt-16 lg:pt-8 max-w-7xl mx-auto">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default App;
