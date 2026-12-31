import React, { useState } from 'react';
import { MockStatus, MockTestRecord, StudyData } from '../../types/study';
import { formatDayMonth, formatShortDate } from '../../utils/dates';
import { getMockAnalytics } from '../../utils/schedule';
import { IconEdit, IconTrash } from '../Icons';

interface MockTestsViewProps {
  data: StudyData;
  selectedDate: string;
  todayKey: string;
  onSaveMock: (record: Omit<MockTestRecord, 'id' | 'updatedAt'>, editingId?: string) => void;
  onDeleteMock: (id: string) => void;
}

interface MockFormState {
  date: string;
  status: MockStatus;
  totalScore: string;
  correct: string;
  incorrect: string;
  unattempted: string;
  weakTopicsText: string;
  mistakes: string;
  analysisNotes: string;
}

function emptyForm(defaultDate: string): MockFormState {
  return {
    date: defaultDate,
    status: 'completed',
    totalScore: '',
    correct: '',
    incorrect: '',
    unattempted: '',
    weakTopicsText: '',
    mistakes: '',
    analysisNotes: '',
  };
}

function parseOptionalNumber(val: string): number | null {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export const MockTestsView: React.FC<MockTestsViewProps> = ({
  data,
  selectedDate,
  todayKey,
  onSaveMock,
  onDeleteMock,
}) => {
  const [form, setForm] = useState<MockFormState>(() => emptyForm(selectedDate));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const analytics = getMockAnalytics(data.mocks, todayKey);
  const scoredMocks = analytics.scoreHistory.filter(
    (m): m is MockTestRecord & { totalScore: number } =>
      m.status === 'completed' && m.totalScore !== null
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date) {
      setFormError('Please select a mock test date.');
      return;
    }

    const totalScore = parseOptionalNumber(form.totalScore);
    const correct = parseOptionalNumber(form.correct);
    const incorrect = parseOptionalNumber(form.incorrect);
    const unattempted = parseOptionalNumber(form.unattempted);

    if (form.totalScore.trim() && totalScore === null) {
      setFormError('Total score must be a valid number.');
      return;
    }
    if (
      (correct !== null && correct < 0) ||
      (incorrect !== null && incorrect < 0) ||
      (unattempted !== null && unattempted < 0)
    ) {
      setFormError('Correct, incorrect, and unattempted counts cannot be negative.');
      return;
    }

    const weakTopics = form.weakTopicsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setFormError('');
    onSaveMock(
      {
        date: form.date,
        status: form.status,
        totalScore,
        correct,
        incorrect,
        unattempted,
        weakTopics,
        mistakes: form.mistakes.trim(),
        analysisNotes: form.analysisNotes.trim(),
      },
      editingId ?? undefined
    );

    setEditingId(null);
    setForm(emptyForm(selectedDate));
  };

  const handleStartEdit = (mock: MockTestRecord) => {
    setEditingId(mock.id);
    setForm({
      date: mock.date,
      status: mock.status,
      totalScore: mock.totalScore !== null ? String(mock.totalScore) : '',
      correct: mock.correct !== null ? String(mock.correct) : '',
      incorrect: mock.incorrect !== null ? String(mock.incorrect) : '',
      unattempted: mock.unattempted !== null ? String(mock.unattempted) : '',
      weakTopicsText: mock.weakTopics.join(', '),
      mistakes: mock.mistakes,
      analysisNotes: mock.analysisNotes,
    });
    setFormError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm(selectedDate));
    setFormError('');
  };

  // Build simple SVG trend line coordinates from actual recorded scores
  const renderTrendChart = () => {
    if (scoredMocks.length < 2) {
      return (
        <p className="empty-inline">
          {scoredMocks.length === 0
            ? 'No mock test scores recorded yet. Log your first 1:30–2:30 PM Full Prelims Mock Test to see your trend.'
            : 'Record at least 2 scored mock tests to view your performance trend line.'}
        </p>
      );
    }

    const width = 560;
    const height = 170;
    const padX = 36;
    const padY = 20;
    const scores = scoredMocks.map((m) => m.totalScore);
    const minVal = Math.min(0, Math.floor(Math.min(...scores) - 5));
    const maxVal = Math.max(100, Math.ceil(Math.max(...scores) + 5));
    const range = Math.max(1, maxVal - minVal);

    const points = scoredMocks.map((m, i) => {
      const x =
        padX +
        (i / Math.max(1, scoredMocks.length - 1)) * (width - padX * 2);
      const y =
        height - padY - ((m.totalScore - minVal) / range) * (height - padY * 2);
      return { x, y, mock: m };
    });

    const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    return (
      <div className="trend-wrap">
        <svg
          className="trend-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Mock test score performance trend"
        >
          <line x1={padX} y1={padY} x2={width - padX} y2={padY} className="trend-grid" />
          <line x1={padX} y1={height / 2} x2={width - padX} y2={height / 2} className="trend-grid" />
          <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} className="trend-grid" />
          <polyline
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polylinePoints}
          />
          {points.map((p) => (
            <g key={p.mock.id}>
              <circle cx={p.x} cy={p.y} r="4.2" fill="var(--accent)" />
              <title>{`${formatShortDate(p.mock.date)}: ${p.mock.totalScore}`}</title>
            </g>
          ))}
          <text x={4} y={padY + 4} className="trend-axis-label">{maxVal}</text>
          <text x={4} y={height - padY + 4} className="trend-axis-label">{minVal}</text>
        </svg>
        <div className="trend-labels num">
          <span>{formatDayMonth(scoredMocks[0].date)}</span>
          <span>{formatDayMonth(scoredMocks[scoredMocks.length - 1].date)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="page-stack">
      <section className="page-header-row">
        <div>
          <p className="eyebrow">Daily Slot: 1:30–2:30 PM · Analysis Slot: 9:45–10:00 PM</p>
          <h1 className="page-title">Mock Tests</h1>
          <p className="muted small-text">
            One Full Prelims Mock Test scheduled every day (all 7 days). All records are saved locally with no fabricated data.
          </p>
        </div>
      </section>

      {/* Mock Summary KPIs */}
      <section className="kpi-grid four-col">
        <div className="card kpi-card">
          <div className="kpi-label">Total Completed</div>
          <div className="kpi-value num">{analytics.totalCompleted}</div>
          <div className="kpi-sub">Full mock tests logged</div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-label">Weekly Completion</div>
          <div className="kpi-value num">{analytics.weeklyCompleted} / 7</div>
          <div className="kpi-sub">Completed this week</div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-label">Average Score</div>
          <div className="kpi-value num">
            {analytics.averageScore !== null ? analytics.averageScore : '—'}
          </div>
          <div className="kpi-sub">Across scored mocks</div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-label">Best Score</div>
          <div className="kpi-value num">
            {analytics.bestScore !== null ? analytics.bestScore : '—'}
          </div>
          <div className="kpi-sub">
            {analytics.latestScore !== null ? `Latest: ${analytics.latestScore}` : 'No scores yet'}
          </div>
        </div>
      </section>

      {/* Record / Edit Form + Analytics Side */}
      <div className="two-col-layout">
        <section className="card">
          <h2>{editingId ? 'Edit Mock Test Record' : 'Record Daily Full Mock Test'}</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-row-two">
              <label className="field">
                <span>Mock Date</span>
                <input
                  type="date"
                  className="text-input"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </label>

              <label className="field">
                <span>Completion Status</span>
                <select
                  className="text-input"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as MockStatus })}
                >
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="missed">Missed</option>
                </select>
              </label>
            </div>

            <div className="form-row-four">
              <label className="field">
                <span>Total Score</span>
                <input
                  type="number"
                  step="0.25"
                  className="text-input num"
                  placeholder="e.g. 68.5"
                  value={form.totalScore}
                  onChange={(e) => setForm({ ...form, totalScore: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Correct</span>
                <input
                  type="number"
                  min="0"
                  className="text-input num"
                  placeholder="0"
                  value={form.correct}
                  onChange={(e) => setForm({ ...form, correct: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Incorrect</span>
                <input
                  type="number"
                  min="0"
                  className="text-input num"
                  placeholder="0"
                  value={form.incorrect}
                  onChange={(e) => setForm({ ...form, incorrect: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Unattempted</span>
                <input
                  type="number"
                  min="0"
                  className="text-input num"
                  placeholder="0"
                  value={form.unattempted}
                  onChange={(e) => setForm({ ...form, unattempted: e.target.value })}
                />
              </label>
            </div>

            <label className="field">
              <span>Weak Topics (comma-separated)</span>
              <input
                type="text"
                className="text-input"
                placeholder="e.g. Syllogism, CI & SI, Para Jumbles"
                value={form.weakTopicsText}
                onChange={(e) => setForm({ ...form, weakTopicsText: e.target.value })}
              />
            </label>

            <label className="field">
              <span>Mistakes</span>
              <textarea
                className="notes-area"
                rows={2}
                placeholder="Silly errors, time traps, misread questions..."
                value={form.mistakes}
                onChange={(e) => setForm({ ...form, mistakes: e.target.value })}
              />
            </label>

            <label className="field">
              <span>Personal Analysis Notes (9:45–10:00 PM Review)</span>
              <textarea
                className="notes-area"
                rows={3}
                placeholder="What to fix in tomorrow's mock..."
                value={form.analysisNotes}
                onChange={(e) => setForm({ ...form, analysisNotes: e.target.value })}
              />
            </label>

            {formError && <p className="error-text">{formError}</p>}

            <div className="form-actions">
              <button type="submit" className="btn primary">
                {editingId ? 'Update Mock Record' : 'Save Mock Record'}
              </button>
              {editingId && (
                <button type="button" className="btn ghost" onClick={handleCancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <aside className="side-stack">
          <section className="card">
            <h2>Performance Trend</h2>
            {renderTrendChart()}
          </section>

          <section className="card">
            <h2>Common Weak Topics</h2>
            {analytics.commonWeakTopics.length === 0 ? (
              <p className="empty-inline">
                Weak topics logged in your mock tests will be ranked here automatically.
              </p>
            ) : (
              <ul className="weak-topic-list">
                {analytics.commonWeakTopics.slice(0, 10).map((item) => (
                  <li key={item.topic} className="weak-topic-item">
                    <span>{item.topic}</span>
                    <span className="count-pill num">{item.count}×</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      {/* Score History Table */}
      <section className="card">
        <div className="section-head">
          <h2>Score History</h2>
          <span className="muted small-text num">{data.mocks.length} record{data.mocks.length === 1 ? '' : 's'}</span>
        </div>

        {data.mocks.length === 0 ? (
          <p className="empty-inline">
            No mock test records yet. Use the form above after your 1:30–2:30 PM mock test.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>C / I / U</th>
                  <th>Weak Topics</th>
                  <th>Mistakes &amp; Analysis</th>
                  <th style={{ width: '88px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[...analytics.scoreHistory].reverse().map((m) => (
                  <tr key={m.id}>
                    <td className="nowrap num">{formatShortDate(m.date)}</td>
                    <td>
                      <span className={`status-pill status-${m.status}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="num">
                      <strong>{m.totalScore !== null ? m.totalScore : '—'}</strong>
                    </td>
                    <td className="num nowrap small-text">
                      {m.correct ?? '—'} / {m.incorrect ?? '—'} / {m.unattempted ?? '—'}
                    </td>
                    <td>
                      {m.weakTopics.length > 0 ? (
                        <div className="tag-wrap">
                          {m.weakTopics.map((wt) => (
                            <span key={wt} className="topic-tag">{wt}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="small-text">
                      {m.mistakes && <div><strong>Mistakes:</strong> {m.mistakes}</div>}
                      {m.analysisNotes && <div><strong>Notes:</strong> {m.analysisNotes}</div>}
                      {!m.mistakes && !m.analysisNotes && <span className="muted">—</span>}
                    </td>
                    <td className="nowrap">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn sm"
                          onClick={() => handleStartEdit(m)}
                          aria-label={`Edit mock on ${m.date}`}
                          title="Edit"
                        >
                          <IconEdit />
                        </button>
                        <button
                          type="button"
                          className="icon-btn sm danger"
                          onClick={() => onDeleteMock(m.id)}
                          aria-label={`Delete mock on ${m.date}`}
                          title="Delete"
                        >
                          <IconTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
