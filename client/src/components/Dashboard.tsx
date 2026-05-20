import React from 'react';
import { AlertTriangle, Clock, ListChecks } from 'lucide-react';

interface DashboardProps {
  tasks: Array<{
    id: string;
    status: string;
    priority: string;
    dueDate: string | null;
  }>;
}

export const Dashboard: React.FC<DashboardProps> = ({ tasks }) => {
  const totalTasks = tasks.length;
  
  const completedTasks = tasks.filter((t) => t.status === 'DONE').length;
  
  const highPriorityTasks = tasks.filter(
    (t) => t.priority === 'HIGH' && t.status !== 'DONE'
  ).length;

  // Calculate overdue tasks (tasks with due dates in past and not marked completed)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.status === 'DONE') return false;
    const taskDate = new Date(t.dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  }).length;

  // Calculate circular progress metrics
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // SVG Circumference: 2 * Math.PI * radius (r = 34) => ~213.6
  const radius = 34;
  const strokeCircumference = 2 * Math.PI * radius;
  const strokeDashoffset = strokeCircumference - (completionPercentage / 100) * strokeCircumference;

  return (
    <div className="dashboard-stats">
      {/* 1. Progress Indicator Card */}
      <div className="stats-card-progress glass-panel">
        <div className="progress-details">
          <span className="progress-title">Your Progress</span>
          <span className="progress-subtitle">
            {completedTasks} of {totalTasks} tasks completed
          </span>
        </div>
        <div className="stats-circle-wrapper">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle
              className="progress-ring-circle-bg"
              strokeWidth="6"
              fill="transparent"
              r={radius}
              cx="40"
              cy="40"
            />
            <circle
              className="progress-ring-circle"
              stroke="hsl(var(--color-primary))"
              strokeWidth="6"
              strokeDasharray={`${strokeCircumference} ${strokeCircumference}`}
              style={{ strokeDashoffset }}
              strokeLinecap="round"
              fill="transparent"
              r={radius}
              cx="40"
              cy="40"
            />
          </svg>
          <div className="progress-percentage">{completionPercentage}%</div>
        </div>
      </div>

      {/* 2. Total Open Tasks */}
      <div className="stats-card glass-panel">
        <div className="stats-icon-box" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'hsl(var(--color-primary))' }}>
          <ListChecks size={22} />
        </div>
        <div>
          <div className="stats-num">{totalTasks - completedTasks}</div>
          <div className="stats-label">Active Tasks</div>
        </div>
      </div>

      {/* 3. Glowing High Priority Warning Card */}
      <div className="stats-card glass-panel">
        <div
          className="stats-icon-box"
          style={{
            background: highPriorityTasks > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.1)',
            color: highPriorityTasks > 0 ? 'hsl(var(--color-danger))' : 'hsl(var(--color-warning))',
            boxShadow: highPriorityTasks > 0 ? '0 0 12px rgba(239, 68, 68, 0.2)' : 'none'
          }}
        >
          <AlertTriangle size={22} />
        </div>
        <div>
          <div className="stats-num">{highPriorityTasks}</div>
          <div className="stats-label">Important Alerts</div>
        </div>
      </div>

      {/* 4. Overdue Tasks Warning Card */}
      <div className="stats-card glass-panel">
        <div
          className="stats-icon-box"
          style={{
            background: overdueTasks > 0 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.1)',
            color: overdueTasks > 0 ? 'hsl(var(--color-danger))' : 'hsl(var(--color-success))',
            boxShadow: overdueTasks > 0 ? '0 0 15px rgba(239, 68, 68, 0.25)' : 'none'
          }}
        >
          <Clock size={22} />
        </div>
        <div>
          <div className="stats-num" style={{ color: overdueTasks > 0 ? 'hsl(var(--color-danger))' : 'inherit' }}>
            {overdueTasks}
          </div>
          <div className="stats-label">Overdue Tasks</div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
