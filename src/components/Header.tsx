import React from 'react';
import { RouteId } from '../types/study';
import { IconDownload, IconMoon, IconSun, IconUpload } from './Icons';

interface HeaderProps {
  route: RouteId;
  theme: 'light' | 'dark';
  savedFlash: boolean;
  pendingBacklogCount: number;
  onNavigate: (r: RouteId) => void;
  onToggleTheme: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
}

const NAV_ITEMS: Array<{ id: RouteId; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'weekly', label: 'Weekly Routine' },
  { id: 'syllabus', label: 'Syllabus Tracker' },
  { id: 'mocks', label: 'Mock Tests' },
  { id: 'backlog', label: 'Backlog Tracker' },
];

export const Header: React.FC<HeaderProps> = ({
  route,
  theme,
  savedFlash,
  pendingBacklogCount,
  onNavigate,
  onToggleTheme,
  onExportJson,
  onTriggerImport,
}) => {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-top">
          <button
            type="button"
            className="brand-btn"
            onClick={() => onNavigate('today')}
          >
            <span className="brand-mark" aria-hidden="true">SBI</span>
            <span className="brand-title">My SBI Clerk Study Command Centre</span>
          </button>

          <div className="header-actions">
            <span className={`save-indicator${savedFlash ? ' visible' : ''}`} aria-live="polite">
              Saved
            </span>
            <button
              type="button"
              className="btn ghost sm"
              onClick={onExportJson}
              title="Export backup JSON"
            >
              <IconDownload />
              <span>Export</span>
            </button>
            <button
              type="button"
              className="btn ghost sm"
              onClick={onTriggerImport}
              title="Import backup JSON"
            >
              <IconUpload />
              <span>Import</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
          </div>
        </div>

        <nav className="main-nav" aria-label="Primary sections">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-tab${route === item.id ? ' active' : ''}`}
              aria-current={route === item.id ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              <span>{item.label}</span>
              {item.id === 'backlog' && pendingBacklogCount > 0 && (
                <span className="nav-badge">{pendingBacklogCount}</span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};
