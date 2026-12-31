import React from 'react';
import { WEEKDAY_TIMETABLE, WEEKEND_TIMETABLE } from '../../data/timetable';
import { StudyData } from '../../types/study';
import {
  addDays,
  formatDayMonth,
  formatWeekRange,
  formatWeekdayShort,
  getMondayOfWeek,
  PLAN_START_DATE,
} from '../../utils/dates';
import {
  getChapterStatus,
  getUpcomingChaptersForSubject,
  getWeeklyPlans,
  getWeekNumberForMonday,
} from '../../utils/schedule';
import { IconChevronLeft, IconChevronRight } from '../Icons';

interface WeeklyRoutineViewProps {
  data: StudyData;
  weekMonday: string;
  todayKey: string;
  onChangeWeek: (mondayKey: string) => void;
  onOpenDayInToday: (dateKey: string) => void;
}

export const WeeklyRoutineView: React.FC<WeeklyRoutineViewProps> = ({
  data,
  weekMonday,
  todayKey,
  onChangeWeek,
  onOpenDayInToday,
}) => {
  const weekPlans = getWeeklyPlans(weekMonday);
  const weekNumber = getWeekNumberForMonday(weekMonday);
  const weekSunday = addDays(weekMonday, 6);
  const currentWeekMonday = getMondayOfWeek(todayKey >= PLAN_START_DATE ? todayKey : PLAN_START_DATE);

  const upcomingQuant = getUpcomingChaptersForSubject('quant', weekSunday, 4);
  const upcomingReasoning = getUpcomingChaptersForSubject('reasoning', weekSunday, 4);
  const upcomingEnglish = getUpcomingChaptersForSubject('english', weekSunday, 5);

  return (
    <div className="page-stack">
      <section className="page-header-row">
        <div>
          <p className="eyebrow">Automatic Chapter Schedule · Starts Monday, 4 January 2027</p>
          <h1 className="page-title">
            {weekNumber >= 1 ? `Week ${weekNumber}` : 'Pre-Plan Week'} · {formatWeekRange(weekMonday)}
          </h1>
          <p className="muted small-text">
            Quant assigns 2 consecutive days per chapter; Reasoning assigns 3 consecutive days per unit. Daily Full Mock Test at 1:30–2:30 PM on all 7 days.
          </p>
        </div>

        <div className="date-controls">
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => onChangeWeek(addDays(weekMonday, -7))}
          >
            <IconChevronLeft />
            <span>Prev Week</span>
          </button>
          <button
            type="button"
            className={`btn sm ${weekMonday === PLAN_START_DATE ? 'primary' : 'ghost'}`}
            onClick={() => onChangeWeek(PLAN_START_DATE)}
          >
            Week 1
          </button>
          {currentWeekMonday !== PLAN_START_DATE && (
            <button
              type="button"
              className={`btn sm ${weekMonday === currentWeekMonday ? 'primary' : 'ghost'}`}
              onClick={() => onChangeWeek(currentWeekMonday)}
            >
              Current Week
            </button>
          )}
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => onChangeWeek(addDays(weekMonday, 7))}
          >
            <span>Next Week</span>
            <IconChevronRight />
          </button>
        </div>
      </section>

      {/* Weekly Assigned Chapters Table */}
      <section className="card">
        <div className="section-head">
          <div>
            <h2>Assigned Chapters This Week</h2>
            <p className="muted small-text">
              Click any date to open its full timetable and checklist in Today.
            </p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Day &amp; Date</th>
                <th>Morning (7:30–9:30 AM)</th>
                <th>Quantitative Aptitude</th>
                <th>Reasoning</th>
                <th>English</th>
                <th>Banking Awareness (+ CA)</th>
                <th>Daily Mock</th>
              </tr>
            </thead>
            <tbody>
              {weekPlans.map((day, idx) => {
                const isSatOrSun = idx === 5 || idx === 6;
                const isToday = day.dateKey === todayKey;
                const mock = data.mocks.find((m) => m.date === day.dateKey);

                const qStatus = day.quant.chapter
                  ? getChapterStatus(data.chapterProgress, day.quant.chapter.id)
                  : null;
                const rStatus = day.reasoning.chapter
                  ? getChapterStatus(data.chapterProgress, day.reasoning.chapter.id)
                  : null;
                const eStatus = day.english.chapter
                  ? getChapterStatus(data.chapterProgress, day.english.chapter.id)
                  : null;

                return (
                  <tr
                    key={day.dateKey}
                    className={`${isToday ? 'row-highlight' : ''}${isSatOrSun ? ' row-weekend' : ''}`}
                  >
                    <td className="nowrap">
                      <button
                        type="button"
                        className="date-link"
                        onClick={() => onOpenDayInToday(day.dateKey)}
                      >
                        <strong>{formatWeekdayShort(day.dateKey)}</strong>, {formatDayMonth(day.dateKey)}
                      </button>
                      {isToday && <span className="now-badge ml-sm">Today</span>}
                    </td>
                    <td>
                      {isSatOrSun ? (
                        <span className="badge-backlog">7:45–9:30 AM Backlog</span>
                      ) : (
                        <span className="muted">7:30–9:30 AM Teaching</span>
                      )}
                    </td>
                    <td>
                      {day.quant.chapter ? (
                        <div className="cell-topic">
                          <span>
                            {day.quant.chapter.title}
                            <span className="day-tag">D{day.quant.dayNumber}/2</span>
                          </span>
                          {qStatus && (
                            <span className={`dot-status dot-${qStatus}`} title={qStatus.replace('_', ' ')} />
                          )}
                        </div>
                      ) : (
                        <span className="muted small-text">
                          {day.quant.isBeforePlan ? 'Starts 4 Jan' : 'Revision'}
                        </span>
                      )}
                    </td>
                    <td>
                      {day.reasoning.chapter ? (
                        <div className="cell-topic">
                          <span>
                            {day.reasoning.chapter.title}
                            <span className="day-tag">D{day.reasoning.dayNumber}/3</span>
                          </span>
                          {rStatus && (
                            <span className={`dot-status dot-${rStatus}`} title={rStatus.replace('_', ' ')} />
                          )}
                        </div>
                      ) : (
                        <span className="muted small-text">
                          {day.reasoning.isBeforePlan ? 'Starts 4 Jan' : 'Revision'}
                        </span>
                      )}
                    </td>
                    <td>
                      {day.english.chapter ? (
                        <div className="cell-topic">
                          <span>{day.english.chapter.title}</span>
                          {eStatus && (
                            <span className={`dot-status dot-${eStatus}`} title={eStatus.replace('_', ' ')} />
                          )}
                        </div>
                      ) : (
                        <span className="muted small-text">
                          {day.english.isBeforePlan ? 'Starts 4 Jan' : 'Revision'}
                        </span>
                      )}
                    </td>
                    <td>{day.banking.topicTitle}</td>
                    <td className="nowrap">
                      {mock ? (
                        <span className={`status-pill status-${mock.status}`}>
                          {mock.status === 'completed'
                            ? mock.totalScore !== null
                              ? `${mock.totalScore}`
                              : 'Done'
                            : mock.status}
                        </span>
                      ) : (
                        <span className="muted small-text">1:30 PM</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Upcoming Chapters After This Week */}
      <section className="card">
        <h2>Upcoming Chapters (After {formatDayMonth(weekSunday)})</h2>
        <div className="upcoming-chapters-grid">
          <div className="upcoming-box">
            <h3>Quantitative Aptitude</h3>
            {upcomingQuant.length === 0 ? (
              <p className="muted small-text">All 18 scheduled Quant chapters fall on or before this week.</p>
            ) : (
              <ul className="plain-list">
                {upcomingQuant.map((win) => (
                  <li key={win.chapter.id}>
                    <strong>#{win.chapter.order} {win.chapter.title}</strong>
                    <span className="muted small-text num">
                      {formatDayMonth(win.startDate)} – {formatDayMonth(win.endDate)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="upcoming-box">
            <h3>Reasoning</h3>
            {upcomingReasoning.length === 0 ? (
              <p className="muted small-text">All 28 scheduled Reasoning units fall on or before this week.</p>
            ) : (
              <ul className="plain-list">
                {upcomingReasoning.map((win) => (
                  <li key={win.chapter.id}>
                    <strong>#{win.chapter.order} {win.chapter.title}</strong>
                    <span className="muted small-text num">
                      {formatDayMonth(win.startDate)} – {formatDayMonth(win.endDate)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="upcoming-box">
            <h3>English</h3>
            {upcomingEnglish.length === 0 ? (
              <p className="muted small-text">All 38 scheduled English units fall on or before this week.</p>
            ) : (
              <ul className="plain-list">
                {upcomingEnglish.map((win) => (
                  <li key={win.chapter.id}>
                    <strong>#{win.chapter.order} {win.chapter.title}</strong>
                    <span className="muted small-text num">{formatDayMonth(win.startDate)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Fixed Daily Timetables Reference */}
      <section className="two-col-equal">
        <div className="card">
          <h2>Monday to Friday Timetable</h2>
          <p className="muted small-text">Fixed daily schedule (Asia/Kolkata)</p>
          <div className="table-scroll">
            <table className="data-table compact">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Activity</th>
                </tr>
              </thead>
              <tbody>
                {WEEKDAY_TIMETABLE.map((slot) => (
                  <tr key={slot.id}>
                    <td className="num nowrap">{slot.timeLabel}</td>
                    <td>{slot.activity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2>Saturday &amp; Sunday Timetable</h2>
          <p className="muted small-text">No teaching · 7:45–9:30 AM Backlog Completion · Same from 11:00 AM</p>
          <div className="table-scroll">
            <table className="data-table compact">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Activity</th>
                </tr>
              </thead>
              <tbody>
                {WEEKEND_TIMETABLE.map((slot) => (
                  <tr
                    key={slot.id}
                    className={slot.category === 'backlog' ? 'row-highlight' : ''}
                  >
                    <td className="num nowrap">{slot.timeLabel}</td>
                    <td>{slot.activity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
