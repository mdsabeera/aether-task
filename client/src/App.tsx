import React, { useState, useEffect, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useSocket } from './hooks/useSocket';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { TaskBoard } from './components/TaskBoard';
import { TaskModal } from './components/TaskModal';
import { AuthForm } from './components/AuthForm';
import type { Task } from './components/TaskCard';
import { Menu, Kanban } from 'lucide-react';

const AppContent: React.FC = () => {
  const { isAuthenticated, loading, token, apiBaseUrl, logout } = useAuth();
  
  // Tasks State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Layout & Filter States
  const [layout, setLayout] = useState<'board' | 'list'>('board');
  const [activeFilter, setActiveFilter] = useState<string>('ALL'); // ALL, TODAY, IMPORTANT, Work, Personal, etc.
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  // Mobile Sidebar Drawer
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Modal Control
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // ==========================================
  // API INTEGRATION - REST FETCHERS
  // ==========================================
  const fetchTasks = async () => {
    if (!token) return;
    setError(null);
    try {
      const response = await fetch(`${apiBaseUrl}/api/tasks`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          logout(); // Unauthorized token
          return;
        }
        throw new Error('Failed to retrieve tasks from server.');
      }

      const data = await response.json();
      setTasks(data.tasks);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Server connection error.');
    }
  };

  // Fetch tasks on initial login
  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
    }
  }, [isAuthenticated, token]);

  // ==========================================
  // WEBSOCKET REAL-TIME MUTATIONS
  // ==========================================
  useSocket(
    // onTaskCreated
    (newTask: Task) => {
      setTasks((prev) => {
        // Prevent duplicate appending
        if (prev.some((t) => t.id === newTask.id)) return prev;
        return [newTask, ...prev];
      });
    },
    // onTaskUpdated
    (updatedTask: Task) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      );
    },
    // onTaskDeleted
    (deletedData: { id: string }) => {
      setTasks((prev) => prev.filter((t) => t.id !== deletedData.id));
    }
  );

  // ==========================================
  // CRUD TASK API SUBMISSIONS
  // ==========================================
  const handleTaskSubmit = async (taskData: {
    title: string;
    description: string;
    status: string;
    priority: string;
    category: string;
    dueDate: string | null;
  }) => {
    try {
      const isEditing = !!selectedTask;
      const url = isEditing
        ? `${apiBaseUrl}/api/tasks/${selectedTask.id}`
        : `${apiBaseUrl}/api/tasks`;
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(taskData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save task.');
      }

      // Live state update happens automatically via WebSockets, 
      // but we update instantly for latency-free visual feedback in this browser tab.
      if (isEditing) {
        setTasks((prev) =>
          prev.map((t) => (t.id === selectedTask.id ? data.task : t))
        );
      } else {
        setTasks((prev) => [data.task, ...prev]);
      }
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const handleUpdateStatus = async (id: string, nextStatus: string) => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update task status.');
      }

      // Update in-memory state instantly
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? data.task : t))
      );
    } catch (err) {
      console.error('Failed to change status:', err);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const response = await fetch(`${apiBaseUrl}/api/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete task.');
      }

      // Clear in-memory state instantly
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  // ==========================================
  // CLIENT-SIDE REACTIVE COMPUTATIONS
  // ==========================================
  const isToday = (dateStr: string | null) => {
    if (!dateStr) return false;
    const today = new Date();
    const date = new Date(dateStr);
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // 1. Sidebar Counter Badges
  const taskCounts = useMemo(() => {
    const counts = {
      all: tasks.length,
      today: 0,
      important: 0,
      Work: 0,
      Personal: 0,
      Finance: 0,
      Health: 0,
      Other: 0,
    };

    tasks.forEach((t) => {
      // Due Today counter (not done)
      if (t.dueDate && isToday(t.dueDate) && t.status !== 'DONE') {
        counts.today += 1;
      }
      // Important high-priority counter (not done)
      if (t.priority === 'HIGH' && t.status !== 'DONE') {
        counts.important += 1;
      }
      // Category count loaders
      if (t.category in counts) {
        counts[t.category as keyof typeof counts] += 1;
      }
    });

    return counts;
  }, [tasks]);

  // 2. Search, Filter, and Sort Array Operations
  const processedTasks = useMemo(() => {
    let result = [...tasks];

    // Filter A: Sidebar folders
    if (activeFilter === 'TODAY') {
      result = result.filter((t) => t.dueDate && isToday(t.dueDate));
    } else if (activeFilter === 'IMPORTANT') {
      result = result.filter((t) => t.priority === 'HIGH');
    } else if (activeFilter !== 'ALL') {
      result = result.filter((t) => t.category === activeFilter);
    }

    // Filter B: Priority selection dropdown
    if (priorityFilter !== 'ALL') {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // Filter C: Search keyword
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          (t.description && t.description.toLowerCase().includes(query))
      );
    }

    // Sort: Multi-choice comparison
    result.sort((a, b) => {
      let comparison = 0;

      if (sortBy === 'dueDate') {
        // Handle sorting null due dates to the end
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else {
        // Default: createdAt
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [tasks, activeFilter, priorityFilter, searchQuery, sortBy, sortOrder]);

  const activeFilterLabel = useMemo(() => {
    if (activeFilter === 'ALL') return 'All Tasks';
    if (activeFilter === 'TODAY') return 'Due Today';
    if (activeFilter === 'IMPORTANT') return 'Important Only';
    return `${activeFilter} Category`;
  }, [activeFilter]);

  // Modal Open Handlers
  const handleOpenCreateModal = () => {
    setSelectedTask(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setSelectedTask(task);
    setModalOpen(true);
  };

  // ==========================================
  // ROUTING & CONDITIONAL PORTAL RENDERS
  // ==========================================
  if (loading) {
    return (
      <div className="auth-wrapper" style={{ flexDirection: 'column', gap: '1rem' }}>
        <div className="auth-logo glow-text animate-pulse">
          <Kanban size={48} className="animate-spin" style={{ animationDuration: '3s' }} />
          <span style={{ fontSize: '2.5rem' }}>AetherTask</span>
        </div>
        <div className="user-email">Syncing secure portals...</div>
      </div>
    );
  }

  // Not logged in: show AuthForm Portal
  if (!isAuthenticated) {
    return <AuthForm />;
  }

  // Authenticated Dashboard Layout
  return (
    <div className="app-container">
      {/* Sidebar Component */}
      <Sidebar
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        taskCounts={taskCounts}
      />

      {/* Main Workspace Frame */}
      <main className="main-content">
        {/* Mobile Header Toggle */}
        <header className="mobile-header glass-panel">
          <div className="sidebar-logo glow-text" style={{ fontSize: '1.25rem' }}>
            <Kanban size={18} />
            <span>AetherTask</span>
          </div>
          <button className="card-action-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
        </header>

        {/* Global Error Banner */}
        {error && (
          <div className="error-banner" style={{ margin: '0.5rem 0 1rem 0' }}>
            <span>{error}</span>
            <button className="auth-link" onClick={fetchTasks} style={{ textDecoration: 'underline' }}>
              Retry Sync
            </button>
          </div>
        )}

        {/* 1. Dashboard Metrics Row */}
        <Dashboard tasks={tasks} />

        {/* 2. Tasks Filters & List/Kanban Views */}
        <TaskBoard
          tasks={processedTasks}
          layout={layout}
          setLayout={setLayout}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          onAddTaskClick={handleOpenCreateModal}
          onEditTask={handleOpenEditModal}
          onDeleteTask={handleDeleteTask}
          onUpdateStatus={handleUpdateStatus}
          activeFilterLabel={activeFilterLabel}
        />
      </main>

      {/* 3. Task Creation/Editor Modal */}
      <TaskModal
        task={selectedTask}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleTaskSubmit}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};
export default App;
