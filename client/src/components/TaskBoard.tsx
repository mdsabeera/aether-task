import React from 'react';
import { TaskCard } from './TaskCard';
import type { Task } from './TaskCard';
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  Inbox,
  ArrowUpDown,
  Compass
} from 'lucide-react';

interface TaskBoardProps {
  tasks: Task[];
  layout: 'board' | 'list';
  setLayout: (layout: 'board' | 'list') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  sortBy: string;
  setSortBy: (sortBy: string) => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (order: 'asc' | 'desc') => void;
  onAddTaskClick: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onUpdateStatus: (id: string, nextStatus: string) => void;
  activeFilterLabel: string;
}

const COLUMNS = [
  { id: 'TODO', title: 'To Do', color: '#06b6d4' },       // Cyan
  { id: 'IN_PROGRESS', title: 'In Progress', color: '#f59e0b' }, // Amber
  { id: 'REVIEW', title: 'Under Review', color: '#a855f7' },   // Purple
  { id: 'DONE', title: 'Completed', color: '#10b981' },      // Emerald
];

export const TaskBoard: React.FC<TaskBoardProps> = ({
  tasks,
  layout,
  setLayout,
  searchQuery,
  setSearchQuery,
  priorityFilter,
  setPriorityFilter,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
  onAddTaskClick,
  onEditTask,
  onDeleteTask,
  onUpdateStatus,
  activeFilterLabel,
}) => {
  
  // Local toggle sort order
  const handleToggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const hasTasks = tasks.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      {/* Search & Actions Header Row */}
      <div className="actions-header">
        <div className="search-filter-row">
          {/* Text Search Input */}
          <div className="search-input-box">
            <Search className="form-icon" style={{ left: '0.9rem' }} />
            <input
              type="text"
              placeholder="Search title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Quick Filter: Priority */}
          <select
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>

          {/* Sort By Dropdown */}
          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="createdAt">Date Created</option>
            <option value="dueDate">Due Date</option>
            <option value="title">Task Name</option>
          </select>

          {/* Sort Order Toggle */}
          <button
            className="filter-select"
            onClick={handleToggleSortOrder}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg-card)' }}
            title={`Sort in ${sortOrder === 'asc' ? 'Descending' : 'Ascending'} order`}
          >
            <ArrowUpDown size={16} />
            <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 700 }}>
              {sortOrder}
            </span>
          </button>
        </div>

        {/* Layout & Create Button Wrapper */}
        <div className="layout-add-row" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Layout switches */}
          <div className="view-layout-toggle">
            <button
              className={`layout-btn ${layout === 'board' ? 'active' : ''}`}
              onClick={() => setLayout('board')}
              title="Kanban Board view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              className={`layout-btn ${layout === 'list' ? 'active' : ''}`}
              onClick={() => setLayout('list')}
              title="Detailed List view"
            >
              <List size={16} />
            </button>
          </div>

          {/* New Task trigger */}
          <button className="add-task-btn glow-gradient" onClick={onAddTaskClick}>
            <Plus size={18} />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem' }}>
        <Compass size={16} style={{ color: 'hsl(var(--color-primary))' }} />
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Active Filter: <span style={{ color: 'var(--text-main)', textDecoration: 'underline' }}>{activeFilterLabel}</span>
        </span>
      </div>

      {/* Main tasks container */}
      {!hasTasks ? (
        <div className="empty-state glass-panel" style={{ borderRadius: 'var(--radius-lg)' }}>
          <Inbox className="empty-icon animate-pulse" />
          <h3 className="empty-title">Clear skies in Aether</h3>
          <p className="empty-desc">
            No active workspace tasks were found matching the selected filters. Go ahead and click "Add Task" to start orchestrating!
          </p>
          <button className="add-task-btn glow-gradient" onClick={onAddTaskClick} style={{ marginTop: '0.5rem' }}>
            <Plus size={16} />
            <span>Create Your First Task</span>
          </button>
        </div>
      ) : layout === 'list' ? (
        // Detailed List view render
        <div className="list-view-container">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              layout="list"
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onUpdateStatus={onUpdateStatus}
            />
          ))}
        </div>
      ) : (
        // Kanban Columns rendering
        <div className="kanban-board">
          {COLUMNS.map((column) => {
            const columnTasks = tasks.filter((t) => t.status === column.id);
            return (
              <div key={column.id} className="kanban-column">
                <div className="column-header">
                  <div className="column-title-box">
                    <span
                      className="column-dot"
                      style={{ backgroundColor: column.color }}
                    ></span>
                    <h3 className="column-title">{column.title}</h3>
                  </div>
                  <span className="column-count">{columnTasks.length}</span>
                </div>
                <div className="column-cards-container">
                  {columnTasks.length === 0 ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        padding: '2.5rem 0',
                        border: '1.5px dashed var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        textAlign: 'center',
                      }}
                    >
                      Empty Column
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        layout="board"
                        onEdit={onEditTask}
                        onDelete={onDeleteTask}
                        onUpdateStatus={onUpdateStatus}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default TaskBoard;
