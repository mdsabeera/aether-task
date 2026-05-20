import React, { useState, useEffect } from 'react';
import type { Task } from './TaskCard';
import { X, Save, AlertCircle } from 'lucide-react';

interface TaskModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskData: {
    title: string;
    description: string;
    status: string;
    priority: string;
    category: string;
    dueDate: string | null;
  }) => Promise<void>;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  task,
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [status, setStatus] = useState<string>('TODO');
  const [priority, setPriority] = useState<string>('MEDIUM');
  const [category, setCategory] = useState<string>('Work');
  const [dueDate, setDueDate] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Sync fields when task changes or modal opens
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setPriority(task.priority);
      setCategory(task.category);
      
      // Parse ISO Date to YYYY-MM-DD for input[type="date"]
      if (task.dueDate) {
        const date = new Date(task.dueDate);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        setDueDate(`${yyyy}-${mm}-${dd}`);
      } else {
        setDueDate('');
      }
    } else {
      // Clear fields for new task mode
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('MEDIUM');
      setCategory('Work');
      setDueDate('');
    }
    setError(null);
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (!title.trim()) {
      setError('Task title is required.');
      setSubmitting(false);
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        category,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content glass-panel"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside content
      >
        <div className="modal-header">
          <h2 className="glow-text" style={{ fontSize: '1.5rem' }}>
            {task ? 'Edit Task Settings' : 'Create New Workspace Task'}
          </h2>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="error-banner" style={{ marginBottom: '1.25rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleFormSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Task Title</label>
            <input
              type="text"
              placeholder="e.g. Design homepage wireframes"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ paddingLeft: '1rem' }} // Override padding since no icon is needed here
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Task Description</label>
            <textarea
              placeholder="Write detailed specifications about this task..."
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Row 1: Status & Priority */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status Level</label>
              <select
                className="filter-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW">Under Review</option>
                <option value="DONE">Completed</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Priority Warning</label>
              <select
                className="filter-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority</option>
              </select>
            </div>
          </div>

          {/* Row 2: Category & Due Date */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tag Category</label>
              <select
                className="filter-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Work">Work Folder</option>
                <option value="Personal">Personal Folder</option>
                <option value="Finance">Finance Folder</option>
                <option value="Health">Health Folder</option>
                <option value="Other">Other Folder</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Due Target Date</label>
              <input
                type="date"
                className="filter-select"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={{ height: '42px' }}
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="modal-btn-cancel"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="add-task-btn glow-gradient"
              disabled={submitting}
            >
              <Save size={16} />
              <span>{submitting ? 'Saving changes...' : 'Save Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default TaskModal;
