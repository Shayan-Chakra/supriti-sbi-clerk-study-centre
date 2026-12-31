import React, { useState } from 'react';
import { SUBJECT_META } from '../../data/syllabus';
import { BacklogItem, ChapterStatus, StudyData, SubjectId, SyllabusChapter } from '../../types/study';
import { formatDayMonth, formatShortDate, getUpcomingWeekendDates } from '../../utils/dates';
import { getUnfinishedScheduledChapters } from '../../utils/schedule';
import { IconCheck, IconEdit, IconTrash } from '../Icons';

interface BacklogViewProps {
  data: StudyData;
  todayKey: string;
  onAddBacklog: (title: string, subject: SubjectId | 'general', notes: string) => void;
  onUpdateBacklog: (id: string, title: string, subject: SubjectId | 'general', notes: string) => void;
  onToggleBacklog: (id: string) => void;
  onDeleteBacklog: (id: string) => void;
  onSetChapterStatus: (chapterId: string, status: ChapterStatus) => void;
  onAddChapterToBacklog: (chapter: SyllabusChapter) => void;
}

const SUBJECT_OPTIONS: Array<{ value: SubjectId | 'general'; label: string }> = [
  { value: 'quant', label: 'Quantitative Aptitude' },
  { value: 'reasoning', label: 'Reasoning' },
  { value: 'english', label: 'English' },
  { value: 'banking', label: 'Banking Awareness' },
  { value: 'general', label: 'General / Mock Revision' },
];

export const BacklogView: React.FC<BacklogViewProps> = ({
  data,
  todayKey,
  onAddBacklog,
  onUpdateBacklog,
  onToggleBacklog,
  onDeleteBacklog,
  onSetChapterStatus,
  onAddChapterToBacklog,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectId | 'general'>('quant');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const weekendDates = getUpcomingWeekendDates(todayKey);

  const pendingTasks = data.backlog.filter((item) => !item.completed);
  const completedTasks = data.backlog.filter((item) => item.completed);

  const linkedPendingIds = new Set(
    pendingTasks.filter((t) => t.linkedChapterId).map((t) => t.linkedChapterId)
  );
  const autoUnfinishedChapters = getUnfinishedScheduledChapters(
    data.chapterProgress,
    todayKey
  ).filter((win) => !linkedPendingIds.has(win.chapter.id));

  const totalPendingCount = pendingTasks.length + autoUnfinishedChapters.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    if (editingId) {
      onUpdateBacklog(editingId, trimmed, subject, notes.trim());
      setEditingId(null);
    } else {
      onAddBacklog(trimmed, subject, notes.trim());
    }
    setTitle('');
    setNotes('');
  };

  const handleStartEdit = (item: BacklogItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSubject(item.subject);
    setNotes(item.notes);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setSubject('quant');
    setNotes('');
  };

  const subjectLabel = (sub: SubjectId | 'general') =>
    sub === 'general' ? 'General' : SUBJECT_META[sub].shortLabel;

  return (
    <div className="page-stack">
      <section className="page-header-row">
        <div>
          <p className="eyebrow">Unfinished Tasks Remain Visible Until Manually Completed</p>
          <h1 className="page-title">Backlog Tracker</h1>
        </div>
      </section>

      {/* Prominent Weekend Backlog Session Banner */}
      <section className="weekend-banner">
        <div className="weekend-banner-main">
          <div className="weekend-tag">Weekend Backlog Completion Sessions</div>
          <h2>Saturday &amp; Sunday · 7:45–9:30 AM (No Teaching)</h2>
          <p>
            Dedicated 1 hour 45 minutes every Saturday and Sunday morning to clear unfinished chapters, pending practice sets, and mock error revision.
          </p>
        </div>
        <div className="weekend-dates">
          <div className="weekend-date-pill">
            <span className="muted small-text">Saturday</span>
            <strong className="num">{formatShortDate(weekendDates.saturday)}</strong>
            <span className="small-text num">7:45–9:30 AM</span>
          </div>
          <div className="weekend-date-pill">
            <span className="muted small-text">Sunday</span>
            <strong className="num">{formatShortDate(weekendDates.sunday)}</strong>
            <span className="small-text num">7:45–9:30 AM</span>
          </div>
        </div>
      </section>

      {/* Backlog KPIs */}
      <section className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-label">Total Pending Backlog</div>
          <div className="kpi-value num">{totalPendingCount}</div>
          <div className="kpi-sub">
            {pendingTasks.length} task{pendingTasks.length === 1 ? '' : 's'} + {autoUnfinishedChapters.length} unfinished scheduled chapter{autoUnfinishedChapters.length === 1 ? '' : 's'}
          </div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-label">Completed Backlog</div>
          <div className="kpi-value num">{completedTasks.length}</div>
          <div className="kpi-sub">Manually cleared backlog items</div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-label">Weekend Slot Duration</div>
          <div className="kpi-value num">3h 30m</div>
          <div className="kpi-sub">1h 45m Sat + 1h 45m Sun (7:45–9:30 AM)</div>
        </div>
      </section>

      {/* Add / Edit Backlog Task Form */}
      <section className="card">
        <h2>{editingId ? 'Edit Backlog Task' : 'Add Pending Chapter or Task'}</h2>
        <form className="backlog-form" onSubmit={handleSubmit}>
          <div className="form-row-two">
            <label className="field">
              <span>Chapter or Task Title</span>
              <input
                type="text"
                className="text-input"
                placeholder="e.g. Finish CI & SI timed practice set"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Subject</span>
              <select
                className="text-input"
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectId | 'general')}
              >
                {SUBJECT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Notes (optional)</span>
            <input
              type="text"
              className="text-input"
              placeholder="Specific question numbers, weak areas, or target weekend..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="btn primary">
              {editingId ? 'Save Changes' : 'Add to Backlog'}
            </button>
            {editingId && (
              <button type="button" className="btn ghost" onClick={handleCancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Auto-Surfaced Unfinished Scheduled Chapters */}
      {autoUnfinishedChapters.length > 0 && (
        <section className="card">
          <div className="section-head">
            <div>
              <h2>Unfinished Scheduled Chapters</h2>
              <p className="muted small-text">
                These chapters passed their scheduled dates without being marked Completed. They stay here until you mark them complete.
              </p>
            </div>
            <span className="count-pill num">{autoUnfinishedChapters.length}</span>
          </div>
          <div className="backlog-list">
            {autoUnfinishedChapters.map((win) => (
              <div key={win.chapter.id} className="backlog-row">
                <div className="backlog-row-main">
                  <div className="backlog-row-title">
                    <span className="topic-tag">{SUBJECT_META[win.chapter.subject].shortLabel}</span>
                    <strong>#{win.chapter.order} {win.chapter.title}</strong>
                  </div>
                  <div className="muted small-text num">
                    Scheduled: {formatDayMonth(win.startDate)}
                    {win.startDate !== win.endDate ? ` – ${formatDayMonth(win.endDate)}` : ''}
                  </div>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn ghost xs"
                    onClick={() => onAddChapterToBacklog(win.chapter)}
                  >
                    Move to Task List
                  </button>
                  <button
                    type="button"
                    className="btn primary xs"
                    onClick={() => onSetChapterStatus(win.chapter.id, 'completed')}
                  >
                    Mark Completed
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Pending & Completed Task Lists */}
      <div className="two-col-equal">
        <section className="card">
          <div className="section-head">
            <h2>Pending Backlog Tasks</h2>
            <span className="count-pill num">{pendingTasks.length}</span>
          </div>

          {pendingTasks.length === 0 ? (
            <p className="empty-inline">No pending manual backlog tasks.</p>
          ) : (
            <div className="backlog-list">
              {pendingTasks.map((item) => (
                <div key={item.id} className="backlog-row">
                  <button
                    type="button"
                    className="check-box"
                    onClick={() => onToggleBacklog(item.id)}
                    aria-label={`Mark "${item.title}" completed`}
                  />
                  <div className="backlog-row-main">
                    <div className="backlog-row-title">
                      <span className="topic-tag">{subjectLabel(item.subject)}</span>
                      <span>{item.title}</span>
                    </div>
                    {item.notes && <div className="muted small-text">{item.notes}</div>}
                    <div className="muted xs-text num">Added {formatShortDate(item.createdAt)}</div>
                  </div>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-btn sm"
                      onClick={() => handleStartEdit(item)}
                      aria-label={`Edit "${item.title}"`}
                      title="Edit"
                    >
                      <IconEdit />
                    </button>
                    <button
                      type="button"
                      className="icon-btn sm danger"
                      onClick={() => onDeleteBacklog(item.id)}
                      aria-label={`Delete "${item.title}"`}
                      title="Delete"
                    >
                      <IconTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="section-head">
            <h2>Completed Backlog</h2>
            <span className="count-pill num">{completedTasks.length}</span>
          </div>

          {completedTasks.length === 0 ? (
            <p className="empty-inline">Completed backlog tasks will appear here.</p>
          ) : (
            <div className="backlog-list">
              {completedTasks.map((item) => (
                <div key={item.id} className="backlog-row done">
                  <button
                    type="button"
                    className="check-box checked"
                    onClick={() => onToggleBacklog(item.id)}
                    aria-label={`Reopen "${item.title}"`}
                  >
                    <IconCheck />
                  </button>
                  <div className="backlog-row-main">
                    <div className="backlog-row-title">
                      <span className="topic-tag">{subjectLabel(item.subject)}</span>
                      <span className="line-through">{item.title}</span>
                    </div>
                    {item.notes && <div className="muted small-text">{item.notes}</div>}
                    {item.completedAt && (
                      <div className="muted xs-text num">
                        Completed {formatShortDate(item.completedAt)}
                      </div>
                    )}
                  </div>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-btn sm danger"
                      onClick={() => onDeleteBacklog(item.id)}
                      aria-label={`Delete "${item.title}"`}
                      title="Delete"
                    >
                      <IconTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
