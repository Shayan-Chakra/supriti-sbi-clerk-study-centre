import React from 'react';
import { CURRENT_AFFAIRS_NOTE } from '../../data/syllabus';
import {
  getActiveSlotId,
  getTimetableForDate,
  getUpcomingSlots,
  isWeekendDate,
} from '../../data/timetable';
import { ChapterStatus, RouteId, StudyData, TimetableSlot } from '../../types/study';
import {
  addDays,
  formatFullDate,
  formatWeekdayLong,
  PLAN_START_DATE,
} from '../../utils/dates';
import {
  getChapterStatus,
  getDailyStudyPlan,
  getPendingBacklogCount,
} from '../../utils/schedule';
import { IconCheck, IconChevronLeft, IconChevronRight } from '../Icons';

interface TodayViewProps {
  data: StudyData;
  selectedDate: string;
  todayKey: string;
  kolkataMinutes: number;
  kolkataClock: string;
  onSelectDate: (dateKey: string) => void;
  onToggleSlot: (dateKey: string, slotId: string) => void;
  onUpdateDayNotes: (dateKey: string, notes: string) => void;
  onSetChapterStatus: (chapterId: string, status: ChapterStatus) => void;
  onNavigate: (route: RouteId) => void;
}

const STATUS_OPTIONS: Array<{ value: ChapterStatus; label: string }> = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export const TodayView: React.FC<TodayViewProps> = ({
  data,
  selectedDate,
  todayKey,
  kolkataMinutes,
  kolkataClock,
  onSelectDate,
  onToggleSlot,
  onUpdateDayNotes,
  onSetChapterStatus,
  onNavigate,
}) => {
  const isViewingToday = selectedDate === todayKey;
  const weekend = isWeekendDate(selectedDate);
  const slots = getTimetableForDate(selectedDate);
  const activeSlotId = isViewingToday ? getActiveSlotId(slots, kolkataMinutes) : null;
  const upcomingSlots = isViewingToday
    ? getUpcomingSlots(slots, kolkataMinutes).slice(0, 5)
    : slots.slice(0, 5);

  const dayRecord = data.days[selectedDate] ?? { completedSlotIds: {}, notes: '' };
  const completedCount = slots.filter((s) => Boolean(dayRecord.completedSlotIds[s.id])).length;
  const progressPct = slots.length > 0 ? Math.round((completedCount / slots.length) * 100) : 0;

  const plan = getDailyStudyPlan(selectedDate);
  const pendingBacklog = getPendingBacklogCount(data, selectedDate >= todayKey ? selectedDate : todayKey);

  const mockForDate = data.mocks.find((m) => m.date === selectedDate) ?? null;

  const getSlotTopicHint = (slot: TimetableSlot): string | null => {
    if (slot.id === 'slot-0745-backlog') {
      return `${pendingBacklog} pending backlog item${pendingBacklog === 1 ? '' : 's'}`;
    }
    if (slot.subject === 'quant' && plan.quant.chapter) {
      return `${plan.quant.chapter.title} (Day ${plan.quant.dayNumber}/2)`;
    }
    if (slot.subject === 'reasoning' && plan.reasoning.chapter) {
      return `${plan.reasoning.chapter.title} (Day ${plan.reasoning.dayNumber}/3)`;
    }
    if (slot.subject === 'english' && plan.english.chapter) {
      return plan.english.chapter.title;
    }
    if (slot.subject === 'banking') {
      return `${plan.banking.topicTitle} + Current Affairs`;
    }
    if (slot.id === 'slot-1330-mock') {
      if (mockForDate) {
        return mockForDate.status === 'completed'
          ? `Completed${mockForDate.totalScore !== null ? ` · Score: ${mockForDate.totalScore}` : ''}`
          : `Status: ${mockForDate.status}`;
      }
      return 'Full Prelims Mock Test (not logged yet)';
    }
    return null;
  };

  return (
    <div className="page-stack">
      <section className="page-header-row">
        <div>
          <p className="eyebrow">
            {weekend ? 'Weekend Schedule (No Teaching · Backlog Session Active)' : 'Weekday Schedule (Monday–Friday)'}
            {' · '}Asia/Kolkata ({kolkataClock})
          </p>
          <h1 className="page-title">
            {formatWeekdayLong(selectedDate)}, {formatFullDate(selectedDate)}
          </h1>
          <p className="muted small-text">
            {plan.dayOffset >= 0
              ? `Study Plan Day ${plan.dayOffset + 1} · Week ${plan.weekNumber}`
              : 'Before study plan start (Plan begins Monday, 4 January 2027)'}
          </p>
        </div>

        <div className="date-controls">
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => onSelectDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
          >
            <IconChevronLeft />
            <span>Prev</span>
          </button>
          <button
            type="button"
            className={`btn sm ${isViewingToday ? 'primary' : 'ghost'}`}
            onClick={() => onSelectDate(todayKey)}
          >
            Today
          </button>
          {selectedDate !== PLAN_START_DATE && todayKey < PLAN_START_DATE && (
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => onSelectDate(PLAN_START_DATE)}
            >
              Plan Start (4 Jan)
            </button>
          )}
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => onSelectDate(addDays(selectedDate, 1))}
            aria-label="Next day"
          >
            <span>Next</span>
            <IconChevronRight />
          </button>
          <input
            type="date"
            className="date-input"
            aria-label="Select date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onSelectDate(e.target.value);
            }}
          />
        </div>
      </section>

      {/* Summary KPI Row */}
      <section className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-label">Daily Checklist</div>
          <div className="kpi-value num">
            {completedCount} / {slots.length}
          </div>
          <div className="progress-track" aria-label={`Daily progress ${progressPct}%`}>
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="kpi-sub">{progressPct}% of today&apos;s slots completed</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">Today&apos;s Mock Test (1:30–2:30 PM)</div>
          <div className="kpi-value">
            {mockForDate ? (
              <span className={`status-pill status-${mockForDate.status}`}>
                {mockForDate.status === 'completed'
                  ? 'Completed'
                  : mockForDate.status === 'missed'
                  ? 'Missed'
                  : 'Pending'}
              </span>
            ) : (
              <span className="status-pill status-pending">Pending</span>
            )}
          </div>
          <div className="kpi-sub">
            {mockForDate && mockForDate.totalScore !== null
              ? `Recorded Score: ${mockForDate.totalScore}`
              : '1 Full Prelims Mock Test scheduled daily'}
          </div>
          <button
            type="button"
            className="link-btn"
            onClick={() => onNavigate('mocks')}
          >
            {mockForDate ? 'View / Edit Mock Record →' : 'Log Mock Test →'}
          </button>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">Pending Backlog</div>
          <div className="kpi-value num">{pendingBacklog}</div>
          <div className="kpi-sub">
            {weekend
              ? 'Weekend Backlog Slot: 7:45–9:30 AM today'
              : 'Dedicated weekend slot: Sat & Sun 7:45–9:30 AM'}
          </div>
          <button
            type="button"
            className="link-btn"
            onClick={() => onNavigate('backlog')}
          >
            Open Backlog Tracker →
          </button>
        </div>
      </section>

      {/* Today's Four Subjects */}
      <section className="card">
        <div className="section-head">
          <div>
            <h2>Today&apos;s Assigned Study Topics</h2>
            <p className="muted small-text">
              Automatically scheduled from Monday, 4 January 2027. Update status manually as you finish.
            </p>
          </div>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => onNavigate('syllabus')}
          >
            Full Syllabus
          </button>
        </div>

        <div className="subject-grid">
          {/* Quant */}
          <div className="subject-card subject-quant">
            <div className="subject-card-top">
              <span className="subject-tag">Quantitative Aptitude</span>
              <span className="time-chip">11:00 AM–12:00 PM · 8:30–9:15 PM</span>
            </div>
            {plan.quant.chapter ? (
              <>
                <div className="subject-chapter">
                  #{plan.quant.chapter.order}. {plan.quant.chapter.title}
                </div>
                <div className="subject-day-badge">
                  Day {plan.quant.dayNumber} of {plan.quant.totalDays}
                </div>
                <p className="subject-focus">{plan.quant.focusText}</p>
                <div className="status-control-row">
                  {STATUS_OPTIONS.map((opt) => {
                    const current = getChapterStatus(data.chapterProgress, plan.quant.chapter!.id);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`status-seg${current === opt.value ? ` active seg-${opt.value}` : ''}`}
                        onClick={() => onSetChapterStatus(plan.quant.chapter!.id, opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="subject-focus">{plan.quant.focusText}</p>
            )}
          </div>

          {/* Reasoning */}
          <div className="subject-card subject-reasoning">
            <div className="subject-card-top">
              <span className="subject-tag">Reasoning</span>
              <span className="time-chip">12:00–1:30 PM · 9:15–9:45 PM</span>
            </div>
            {plan.reasoning.chapter ? (
              <>
                <div className="subject-chapter">
                  #{plan.reasoning.chapter.order}. {plan.reasoning.chapter.title}
                </div>
                <div className="subject-day-badge">
                  Day {plan.reasoning.dayNumber} of {plan.reasoning.totalDays}
                </div>
                <p className="subject-focus">{plan.reasoning.focusText}</p>
                <div className="status-control-row">
                  {STATUS_OPTIONS.map((opt) => {
                    const current = getChapterStatus(data.chapterProgress, plan.reasoning.chapter!.id);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`status-seg${current === opt.value ? ` active seg-${opt.value}` : ''}`}
                        onClick={() => onSetChapterStatus(plan.reasoning.chapter!.id, opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="subject-focus">{plan.reasoning.focusText}</p>
            )}
          </div>

          {/* English */}
          <div className="subject-card subject-english">
            <div className="subject-card-top">
              <span className="subject-tag">English</span>
              <span className="time-chip">6:30–7:30 PM · 10:00–10:30 PM</span>
            </div>
            {plan.english.chapter ? (
              <>
                <div className="subject-chapter">
                  #{plan.english.chapter.order}. {plan.english.chapter.title}
                </div>
                <p className="subject-focus">{plan.english.focusText}</p>
                <div className="status-control-row">
                  {STATUS_OPTIONS.map((opt) => {
                    const current = getChapterStatus(data.chapterProgress, plan.english.chapter!.id);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`status-seg${current === opt.value ? ` active seg-${opt.value}` : ''}`}
                        onClick={() => onSetChapterStatus(plan.english.chapter!.id, opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="subject-focus">{plan.english.focusText}</p>
            )}
          </div>

          {/* Banking Awareness */}
          <div className="subject-card subject-banking">
            <div className="subject-card-top">
              <span className="subject-tag">Banking Awareness</span>
              <span className="time-chip">7:30–8:30 PM · 10:30–11:00 PM</span>
            </div>
            <div className="subject-chapter">
              {plan.banking.weekdayName}: {plan.banking.topicTitle}
            </div>
            <p className="subject-focus">{CURRENT_AFFAIRS_NOTE}</p>
            <div className="status-control-row">
              {STATUS_OPTIONS.map((opt) => {
                const current = getChapterStatus(data.chapterProgress, plan.banking.chapter.id);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`status-seg${current === opt.value ? ` active seg-${opt.value}` : ''}`}
                    onClick={() => onSetChapterStatus(plan.banking.chapter.id, opt.value)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Timetable Checklist + Right Rail (Upcoming + Daily Notes) */}
      <div className="two-col-layout">
        <section className="card">
          <div className="section-head">
            <div>
              <h2>{weekend ? 'Weekend Timetable' : 'Daily Timetable'}</h2>
              <p className="muted small-text">
                Tick off each completed slot. {isViewingToday ? 'Current Asia/Kolkata slot is highlighted.' : 'Viewing selected date.'}
              </p>
            </div>
            <span className="count-pill num">
              {completedCount}/{slots.length}
            </span>
          </div>

          <div className="timetable-list" role="list">
            {slots.map((slot) => {
              const checked = Boolean(dayRecord.completedSlotIds[slot.id]);
              const isActive = activeSlotId === slot.id;
              const topicHint = getSlotTopicHint(slot);

              return (
                <div
                  key={slot.id}
                  role="listitem"
                  className={`slot-row${isActive ? ' slot-active' : ''}${checked ? ' slot-done' : ''} cat-${slot.category}`}
                >
                  <button
                    type="button"
                    className={`check-box${checked ? ' checked' : ''}`}
                    onClick={() => onToggleSlot(selectedDate, slot.id)}
                    aria-label={`Mark ${slot.activity} (${slot.timeLabel}) as ${checked ? 'incomplete' : 'complete'}`}
                    aria-pressed={checked}
                  >
                    {checked && <IconCheck />}
                  </button>

                  <div className="slot-time num">{slot.timeLabel}</div>

                  <div className="slot-body">
                    <div className="slot-activity">
                      <span>{slot.activity}</span>
                      {isActive && <span className="now-badge">Current</span>}
                    </div>
                    {topicHint && <div className="slot-hint">{topicHint}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="side-stack">
          <section className="card">
            <h2>Upcoming Activities</h2>
            <p className="muted small-text">
              {isViewingToday
                ? 'Remaining slots for today (Asia/Kolkata)'
                : 'Starting slots for selected date'}
            </p>
            {upcomingSlots.length === 0 ? (
              <p className="empty-inline">All scheduled slots for today have passed.</p>
            ) : (
              <ul className="upcoming-list">
                {upcomingSlots.map((slot) => (
                  <li key={slot.id} className="upcoming-item">
                    <span className="upcoming-time num">{slot.timeLabel}</span>
                    <span className="upcoming-name">{slot.activity}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h2>Daily Notes</h2>
            <p className="muted small-text">
              Quick revision points, formula reminders, or blockers for {formatFullDate(selectedDate)}.
            </p>
            <textarea
              className="notes-area"
              rows={6}
              placeholder="Write daily study notes here..."
              value={dayRecord.notes}
              onChange={(e) => onUpdateDayNotes(selectedDate, e.target.value)}
            />
          </section>
        </aside>
      </div>
    </div>
  );
};
