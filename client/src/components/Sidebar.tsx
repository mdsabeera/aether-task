import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Kanban,
  CheckSquare,
  Calendar,
  AlertCircle,
  LogOut,
  Sun,
  Moon,
  X
} from 'lucide-react';

interface SidebarProps {
  activeFilter: string;
  setActiveFilter: (filter: string) => void;
  isOpen: boolean;
  onClose: () => void;
  taskCounts: {
    all: number;
    today: number;
    important: number;
    Work: number;
    Personal: number;
    Finance: number;
    Health: number;
    Other: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeFilter,
  setActiveFilter,
  isOpen,
  onClose,
  taskCounts,
}) => {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Load saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('aethertask_theme') as 'dark' | 'light' | null;
    const initialTheme = savedTheme || 'dark';
    setTheme(initialTheme);
    document.documentElement.setAttribute('data-theme', initialTheme);
  }, []);

  const handleThemeChange = (newTheme: 'dark' | 'light') => {
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('aethertask_theme', newTheme);
  };

  const handleFilterClick = (filter: string) => {
    setActiveFilter(filter);
    onClose(); // Auto-close sidebar on mobile after clicking
  };

  if (!user) return null;

  // Get initial letters of username
  const initials = user.username.slice(0, 2).toUpperCase();

  const CATEGORY_COLORS: Record<string, string> = {
    Work: '#3b82f6',     // Blue
    Personal: '#10b981', // Emerald
    Finance: '#f59e0b',  // Amber
    Health: '#ec4899',   // Pink
    Other: '#a855f7',    // Purple
  };

  return (
    <>
      {/* Mobile Drawer Overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'show' : ''}`}
        onClick={onClose}
      ></div>

      <aside className={`sidebar glass-panel ${isOpen ? 'open' : ''}`}>
        {/* Sidebar Header */}
        <div className="sidebar-brand">
          <div className="sidebar-logo glow-text">
            <Kanban size={24} style={{ color: 'hsl(var(--color-primary))' }} />
            <span>AetherTask</span>
          </div>
          <button
            className="card-action-btn mobile-close-btn"
            onClick={onClose}
            style={{ display: isOpen ? 'block' : 'none' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* User Card */}
        <div className="sidebar-user">
          <div
            className="avatar-circle"
            style={{ backgroundColor: user.avatar || 'hsl(var(--color-primary))' }}
          >
            {initials}
          </div>
          <div className="user-info">
            <span className="username">{user.username}</span>
            <span className="user-email">{user.email}</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <ul className="sidebar-menu">
          <li className="menu-section-label">Workspace</li>
          
          <li
            className={`menu-item ${activeFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => handleFilterClick('ALL')}
          >
            <div className="menu-item-left">
              <CheckSquare size={18} />
              <span>All Tasks</span>
            </div>
            <span className="badge-count">{taskCounts.all}</span>
          </li>

          <li
            className={`menu-item ${activeFilter === 'TODAY' ? 'active' : ''}`}
            onClick={() => handleFilterClick('TODAY')}
          >
            <div className="menu-item-left">
              <Calendar size={18} />
              <span>Due Today</span>
            </div>
            <span className="badge-count">{taskCounts.today}</span>
          </li>

          <li
            className={`menu-item ${activeFilter === 'IMPORTANT' ? 'active' : ''}`}
            onClick={() => handleFilterClick('IMPORTANT')}
          >
            <div className="menu-item-left">
              <AlertCircle size={18} />
              <span>Important</span>
            </div>
            <span className="badge-count">{taskCounts.important}</span>
          </li>

          <li className="menu-section-label">Categories</li>
          {['Work', 'Personal', 'Finance', 'Health', 'Other'].map((category) => (
            <li
              key={category}
              className={`menu-item ${activeFilter === category ? 'active' : ''}`}
              onClick={() => handleFilterClick(category)}
            >
              <div className="menu-item-left">
                <span
                  className="category-dot"
                  style={{ backgroundColor: CATEGORY_COLORS[category] }}
                ></span>
                <span>{category}</span>
              </div>
              <span className="badge-count">
                {taskCounts[category as keyof typeof taskCounts] || 0}
              </span>
            </li>
          ))}
        </ul>

        {/* Sidebar Footer Controls */}
        <div className="sidebar-footer">
          {/* Theme Selector */}
          <div className="theme-btn-group">
            <button
              className={`theme-option-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => handleThemeChange('dark')}
            >
              <Moon size={14} />
              <span>Dark</span>
            </button>
            <button
              className={`theme-option-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => handleThemeChange('light')}
            >
              <Sun size={14} />
              <span>Light</span>
            </button>
          </div>

          {/* Logout Trigger */}
          <button className="logout-btn" onClick={logout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
export default Sidebar;
