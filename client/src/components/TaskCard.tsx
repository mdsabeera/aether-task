import React from 'react';
import {
  Calendar,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;    // "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE"
  priority: string;  // "LOW" | "MEDIUM" | "HIGH"
  category: string;  // "Work" | "Personal" | "Finance" | "Health" | "Other"
  dueDate: string | null;
  createdAt: string;
}

interface TaskCardProps {
  task: Task;
  layout: 'board' | 'list';
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, nextStatus: string) => void;
}

const STATUS_FLOW = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];

const PRIORITY_COLORS: Record<string, string> = {
  HIGH: 'hsl(var(--color-danger))',
  MEDIUM: 'hsl(var(--color-warning))',
  LOW: 'hsl(var(--color-success))',
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  layout,
  onEdit,
  onDelete,
  onUpdateStatus,
}) => {
  const isCompleted = task.status === 'DONE';

  const handleToggleComplete = () => {
    const nextStatus = isCompleted ? 'TODO' : 'DONE';
    
    if (nextStatus === 'DONE') {
      // Pop gorgeous completion confetti!
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#6366f1', '#a855f7', '#10b981', '#06b6d4'],
      });
    }
    
    onUpdateStatus(task.id, nextStatus);
  };

  const handleMoveStatus = (direction: 'left' | 'right') => {
    const currentIndex = STATUS_FLOW.indexOf(task.status);
    let nextIndex = currentIndex;
    
    if (direction === 'left' && currentIndex > 0) {
      nextIndex = currentIndex - 1;
    } else if (direction === 'right' && currentIndex < STATUS_FLOW.length - 1) {
      nextIndex = currentIndex + 1;
    }
    
    if (nextIndex !== currentIndex) {
      const nextStatus = STATUS_FLOW[nextIndex];
      if (nextStatus === 'DONE') {
        confetti({
          particleCount: 50,
          spread: 45,
          origin: { y: 0.7 }
        });
      }
      onUpdateStatus(task.id, nextStatus);
    }
  };

  // Format date readable
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  // Check if task is overdue
  const isOverdue = () => {
    if (!task.dueDate || isCompleted) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(task.dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  };

  const formattedDate = formatDate(task.dueDate);
  const overdue = isOverdue();

  if (layout === 'list') {
    // ==========================================
    // RENDER: LIST VIEW LAYOUT
    // ==========================================
    return (
      <div className="list-item-card glass-card">
        <div className="list-item-left">
          {/* Checkbox trigger */}
          <div
            className={`custom-checkbox ${isCompleted ? 'checked' : ''}`}
            onClick={handleToggleComplete}
          >
            {isCompleted && <Check size={14} strokeWidth={3} />}
          </div>

          <div className="list-item-title-desc">
            <h3 className={`task-title ${isCompleted ? 'completed' : ''}`}>
              {task.title}
            </h3>
            {task.description && (
              <p className="list-item-desc">{task.description}</p>
            )}
          </div>
        </div>

        <div className="list-item-right">
          {/* Category Tag */}
          <span className="task-category-tag">{task.category}</span>

          {/* Priority */}
          <span className={`badge-priority ${task.priority.toLowerCase()}`}>
            {task.priority}
          </span>

          {/* Due Date */}
          {formattedDate && (
            <div className={`task-date ${overdue ? 'overdue' : ''}`}>
              <Calendar size={14} />
              <span>{formattedDate}</span>
            </div>
          )}

          {/* Kanban Shift status buttons */}
          <div className="status-changer">
            <button
              className="card-action-btn"
              disabled={task.status === 'TODO'}
              onClick={() => handleMoveStatus('left')}
              style={{ opacity: task.status === 'TODO' ? 0.3 : 1 }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              className="card-action-btn"
              disabled={task.status === 'DONE'}
              onClick={() => handleMoveStatus('right')}
              style={{ opacity: task.status === 'DONE' ? 0.3 : 1 }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* CRUD buttons */}
          <div className="task-actions">
            <button className="card-action-btn" onClick={() => onEdit(task)}>
              <Edit2 size={15} />
            </button>
            <button className="card-action-btn delete" onClick={() => onDelete(task.id)}>
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: KANBAN BOARD CARD
  // ==========================================
  return (
    <div className="task-card glass-card">
      {/* Priority accent border strip */}
      <div
        className="task-card-glow"
        style={{ backgroundColor: PRIORITY_COLORS[task.priority] || 'transparent' }}
      ></div>

      <div className="task-header">
        <h3 className={`task-title ${isCompleted ? 'completed' : ''}`}>
          {task.title}
        </h3>
        
        {/* Checkbox trigger */}
        <div
          className={`custom-checkbox ${isCompleted ? 'checked' : ''}`}
          onClick={handleToggleComplete}
          style={{ flexShrink: 0 }}
        >
          {isCompleted && <Check size={12} strokeWidth={3} />}
        </div>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
        <span className="task-category-tag">{task.category}</span>
        <span className={`badge-priority ${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>

      <div className="task-meta-row">
        {/* Due Date */}
        {formattedDate ? (
          <div className={`task-date ${overdue ? 'overdue' : ''}`}>
            <Calendar size={13} />
            <span>{formattedDate}</span>
          </div>
        ) : (
          <div></div> // Spacer
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Shift status buttons */}
          <div className="status-changer">
            {task.status !== 'TODO' && (
              <button className="card-action-btn" onClick={() => handleMoveStatus('left')}>
                <ChevronLeft size={14} />
              </button>
            )}
            {task.status !== 'DONE' && (
              <button className="card-action-btn" onClick={() => handleMoveStatus('right')}>
                <ChevronRight size={14} />
              </button>
            )}
          </div>

          {/* Actions */}
          <div className="task-actions">
            <button className="card-action-btn" onClick={() => onEdit(task)}>
              <Edit2 size={13} />
            </button>
            <button className="card-action-btn delete" onClick={() => onDelete(task.id)}>
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TaskCard;
