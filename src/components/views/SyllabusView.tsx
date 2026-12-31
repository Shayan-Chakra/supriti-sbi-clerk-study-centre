import React, { useState } from 'react';
import {
  CHAPTERS_BY_SUBJECT,
  CURRENT_AFFAIRS_NOTE,
  QUANT_DAY_FOCUS,
  REASONING_DAY_FOCUS,
  SUBJECT_META,
} from '../../data/syllabus';
import { ChapterStatus, StudyData, SubjectId, SyllabusChapter } from '../../types/study';
import { formatDayMonth } from '../../utils/dates';
import {
  getChapterScheduleWindow,
  getChapterStatus,
  getOverallSyllabusStats,
  getSubjectStats,
} from '../../utils/schedule';

interface SyllabusViewProps {
  data: StudyData;
  todayKey: string;
  onSetChapterStatus: (chapterId: string, status: ChapterStatus) => void;
  onUpdateChapterNotes: (chapterId: string, notes: string) => void;
  onAddChapterToBacklog: (chapter: SyllabusChapter) => void;
}

const SUBJECT_TABS: SubjectId[] = ['quant', 'reasoning', 'english', 'banking'];

const STATUS_OPTIONS: Array<{ value: ChapterStatus; label: string }> = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export const SyllabusView: React.FC<SyllabusViewProps> = ({
  data,
  todayKey,
  onSetChapterStatus,
  onUpdateChapterNotes,
  onAddChapterToBacklog,
}) => {
  const [activeSubject, setActiveSubject] = useState<SubjectId>('quant');
  const [statusFilter, setStatusFilter] = useState<'all' | ChapterStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const overall = getOverallSyllabusStats(data.chapterProgress);
  const subjectStats = getSubjectStats(data.chapterProgress, activeSubject);
  const chapters = CHAPTERS_BY_SUBJECT[activeSubject];
  const meta = SUBJECT_META[activeSubject];

  const filteredChapters = chapters.filter((ch) => {
    const st = getChapterStatus(data.chapterProgress, ch.id);
    if (statusFilter !== 'all' && st !== statusFilter) return false;
    if (searchTerm.trim() && !ch.title.toLowerCase().includes(searchTerm.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const existingBacklogChapterIds = new Set(
    data.backlog
      .filter((b) => !b.completed && b.linkedChapterId)
      .map((b) => b.linkedChapterId)
  );

  return (
    <div className="page-stack">
      <section className="page-header-row">
        <div>
          <p className="eyebrow">Four Subject Trackers · Manual Completion Control</p>
          <h1 className="page-title">Syllabus Tracker</h1>
          <p className="muted small-text">
            Overall progress: <strong className="num">{overall.completed} / {overall.total}</strong> chapters completed ({overall.percentage}%) · <strong className="num">{overall.pending}</strong> pending.
          </p>
        </div>
      </section>

      {/* Four Subject Summary Cards */}
      <section className="subject-summary-grid">
        {SUBJECT_TABS.map((subId) => {
          const st = getSubjectStats(data.chapterProgress, subId);
          const m = SUBJECT_META[subId];
          const isSelected = activeSubject === subId;
          return (
            <button
              key={subId}
              type="button"
              className={`card subject-stat-card${isSelected ? ' selected' : ''}`}
              onClick={() => {
                setActiveSubject(subId);
                setStatusFilter('all');
                setSearchTerm('');
              }}
            >
              <div className="subject-stat-top">
                <span className="subject-stat-name">{m.label}</span>
                <span className="num subject-stat-pct">{st.percentage}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${st.percentage}%` }} />
              </div>
              <div className="subject-stat-counts num">
                <span>{st.completed}/{st.total} done</span>
                <span>{st.pending} pending</span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Active Subject Panel */}
      <section className="card">
        <div className="section-head">
          <div>
            <h2>{meta.label}</h2>
            <p className="muted small-text">{meta.plannedDurationNote}</p>
          </div>
          <div className="subject-inline-stats num">
            <span className="stat-chip">Completed: <strong>{subjectStats.completed}</strong></span>
            <span className="stat-chip">In Progress: <strong>{subjectStats.inProgress}</strong></span>
            <span className="stat-chip">Pending: <strong>{subjectStats.pending}</strong></span>
          </div>
        </div>

        {/* Subject-specific study rule guidance */}
        {activeSubject === 'quant' && (
          <div className="info-banner">
            <strong>2-Day Chapter Structure (36 days total):</strong> {QUANT_DAY_FOCUS[1]} {QUANT_DAY_FOCUS[2]}
          </div>
        )}
        {activeSubject === 'reasoning' && (
          <div className="info-banner">
            <strong>3-Day Unit Structure (84 days total):</strong> {REASONING_DAY_FOCUS[1]} {REASONING_DAY_FOCUS[2]} {REASONING_DAY_FOCUS[3]}
          </div>
        )}
        {activeSubject === 'banking' && (
          <div className="info-banner">
            <strong>Weekly Repeating Schedule + Current Affairs:</strong> {CURRENT_AFFAIRS_NOTE}
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="filter-bar">
          <div className="filter-pills" role="group" aria-label="Filter chapters by status">
            {(
              [
                { id: 'all', label: `All (${subjectStats.total})` },
                { id: 'not_started', label: `Not Started (${subjectStats.notStarted})` },
                { id: 'in_progress', label: `In Progress (${subjectStats.inProgress})` },
                { id: 'completed', label: `Completed (${subjectStats.completed})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-pill${statusFilter === f.id ? ' active' : ''}`}
                onClick={() => setStatusFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="text-input search-input"
            placeholder={`Search ${meta.shortLabel} chapters...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '48px' }}>#</th>
                <th>Chapter / Unit</th>
                <th>{activeSubject === 'banking' ? 'Weekly Slot' : 'Scheduled Dates'}</th>
                <th>Status</th>
                <th>Notes</th>
                <th style={{ width: '120px' }}>Backlog</th>
              </tr>
            </thead>
            <tbody>
              {filteredChapters.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    No chapters match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredChapters.map((ch) => {
                  const status = getChapterStatus(data.chapterProgress, ch.id);
                  const notes = data.chapterProgress[ch.id]?.notes ?? '';
                  const win = getChapterScheduleWindow(ch);
                  const isPastDueUnfinished =
                    Boolean(win && win.endDate < todayKey && status !== 'completed');
                  const alreadyInBacklog = existingBacklogChapterIds.has(ch.id);

                  return (
                    <tr key={ch.id} className={isPastDueUnfinished ? 'row-overdue' : ''}>
                      <td className="num muted">{ch.order}</td>
                      <td>
                        <div className="chapter-title-cell">
                          <span>{ch.title}</span>
                          {isPastDueUnfinished && (
                            <span className="overdue-tag">Unfinished</span>
                          )}
                        </div>
                      </td>
                      <td className="num nowrap muted small-text">
                        {win
                          ? win.startDate === win.endDate
                            ? formatDayMonth(win.startDate)
                            : `${formatDayMonth(win.startDate)} – ${formatDayMonth(win.endDate)}`
                          : 'Every week'}
                      </td>
                      <td>
                        <div className="status-control-row compact">
                          {STATUS_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              className={`status-seg${status === opt.value ? ` active seg-${opt.value}` : ''}`}
                              onClick={() => onSetChapterStatus(ch.id, opt.value)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td>
                        <input
                          type="text"
                          className="inline-note-input"
                          placeholder="Add note..."
                          aria-label={`Notes for ${ch.title}`}
                          value={notes}
                          onChange={(e) => onUpdateChapterNotes(ch.id, e.target.value)}
                        />
                      </td>
                      <td>
                        {status === 'completed' ? (
                          <span className="muted small-text">Done</span>
                        ) : alreadyInBacklog ? (
                          <span className="badge-backlog">In Backlog</span>
                        ) : (
                          <button
                            type="button"
                            className="btn ghost xs"
                            onClick={() => onAddChapterToBacklog(ch)}
                          >
                            + Backlog
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
