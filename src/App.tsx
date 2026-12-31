import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { ImportModal } from './components/ImportModal';
import { BacklogView } from './components/views/BacklogView';
import { MockTestsView } from './components/views/MockTestsView';
import { SyllabusView } from './components/views/SyllabusView';
import { TodayView } from './components/views/TodayView';
import { WeeklyRoutineView } from './components/views/WeeklyRoutineView';
import {
  ChapterStatus,
  MockTestRecord,
  RouteId,
  StudyData,
  SubjectId,
  SyllabusChapter,
} from './types/study';
import {
  getInitialSelectedDate,
  getKolkataClockString,
  getKolkataNowMinutes,
  getKolkataTodayKey,
  getMondayOfWeek,
  PLAN_START_DATE,
} from './utils/dates';
import { getPendingBacklogCount } from './utils/schedule';
import {
  BackupImportSummary,
  buildBackupJson,
  loadStudyData,
  parseAndValidateBackup,
  saveStudyData,
} from './utils/storage';

const VALID_ROUTES: RouteId[] = ['today', 'weekly', 'syllabus', 'mocks', 'backlog'];

function parseHashRoute(): RouteId {
  const hash = window.location.hash.replace(/^#/, '') as RouteId;
  return VALID_ROUTES.includes(hash) ? hash : 'today';
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const App: React.FC = () => {
  const [data, setData] = useState<StudyData>(() => loadStudyData());
  const [route, setRoute] = useState<RouteId>(() => parseHashRoute());
  const [todayKey, setTodayKey] = useState<string>(() => getKolkataTodayKey());
  const [selectedDate, setSelectedDate] = useState<string>(() => getInitialSelectedDate());
  const [weekMonday, setWeekMonday] = useState<string>(() => {
    const today = getKolkataTodayKey();
    return today >= PLAN_START_DATE ? getMondayOfWeek(today) : PLAN_START_DATE;
  });
  const [kolkataMinutes, setKolkataMinutes] = useState<number>(() => getKolkataNowMinutes());
  const [kolkataClock, setKolkataClock] = useState<string>(() => getKolkataClockString());

  const [savedFlash, setSavedFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [pendingImport, setPendingImport] = useState<{
    data: StudyData;
    summary: BackupImportSummary;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 3200);
  }, []);

  const commit = useCallback((updater: (prev: StudyData) => StudyData) => {
    setData((prev) => {
      const next = updater(prev);
      saveStudyData(next);
      return next;
    });
    setSavedFlash(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setSavedFlash(false), 900);
  }, []);

  // Keep Asia/Kolkata time updated every 30 seconds for live slot highlighting
  useEffect(() => {
    const refreshClock = () => {
      const now = new Date();
      setTodayKey(getKolkataTodayKey(now));
      setKolkataMinutes(getKolkataNowMinutes(now));
      setKolkataClock(getKolkataClockString(now));
    };
    const interval = window.setInterval(refreshClock, 30000);
    return () => window.clearInterval(interval);
  }, []);

  // Hash routing sync
  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Apply light/dark theme attribute
  useEffect(() => {
    const root = document.documentElement;
    if (data.theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', data.theme === 'dark' ? '#111827' : '#F8F9FA');
    }
    document.title = 'My SBI Clerk Study Command Centre';
  }, [data.theme]);

  const navigate = useCallback((nextRoute: RouteId) => {
    window.location.hash = nextRoute;
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Theme toggle
  const handleToggleTheme = () => {
    commit((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  // Daily timetable slot toggle
  const handleToggleSlot = (dateKey: string, slotId: string) => {
    commit((prev) => {
      const existing = prev.days[dateKey] ?? { completedSlotIds: {}, notes: '' };
      const nextCompleted = { ...existing.completedSlotIds };
      if (nextCompleted[slotId]) {
        delete nextCompleted[slotId];
      } else {
        nextCompleted[slotId] = true;
      }
      return {
        ...prev,
        days: {
          ...prev.days,
          [dateKey]: {
            ...existing,
            completedSlotIds: nextCompleted,
          },
        },
      };
    });
  };

  const handleUpdateDayNotes = (dateKey: string, notes: string) => {
    commit((prev) => {
      const existing = prev.days[dateKey] ?? { completedSlotIds: {}, notes: '' };
      return {
        ...prev,
        days: {
          ...prev.days,
          [dateKey]: {
            ...existing,
            notes,
          },
        },
      };
    });
  };

  // Chapter status & notes (always manual, never silently completed)
  const handleSetChapterStatus = (chapterId: string, status: ChapterStatus) => {
    commit((prev) => {
      const existing = prev.chapterProgress[chapterId] ?? { status: 'not_started', notes: '' };
      return {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [chapterId]: {
            ...existing,
            status,
            updatedAt: getKolkataTodayKey(),
          },
        },
      };
    });
  };

  const handleUpdateChapterNotes = (chapterId: string, notes: string) => {
    commit((prev) => {
      const existing = prev.chapterProgress[chapterId] ?? { status: 'not_started', notes: '' };
      return {
        ...prev,
        chapterProgress: {
          ...prev.chapterProgress,
          [chapterId]: {
            ...existing,
            notes,
            updatedAt: getKolkataTodayKey(),
          },
        },
      };
    });
  };

  // Mock test CRUD
  const handleSaveMock = (
    record: Omit<MockTestRecord, 'id' | 'updatedAt'>,
    editingId?: string
  ) => {
    const nowDate = getKolkataTodayKey();
    commit((prev) => {
      if (editingId) {
        return {
          ...prev,
          mocks: prev.mocks.map((m) =>
            m.id === editingId ? { ...record, id: editingId, updatedAt: nowDate } : m
          ),
        };
      }
      return {
        ...prev,
        mocks: [
          ...prev.mocks,
          {
            ...record,
            id: createId('mock'),
            updatedAt: nowDate,
          },
        ],
      };
    });
    showToast(editingId ? 'Mock test record updated.' : 'Mock test saved.');
  };

  const handleDeleteMock = (id: string) => {
    commit((prev) => ({
      ...prev,
      mocks: prev.mocks.filter((m) => m.id !== id),
    }));
    showToast('Mock test record deleted.');
  };

  // Backlog CRUD
  const handleAddBacklog = (title: string, subject: SubjectId | 'general', notes: string) => {
    const nowDate = getKolkataTodayKey();
    commit((prev) => ({
      ...prev,
      backlog: [
        {
          id: createId('bl'),
          title,
          subject,
          notes,
          completed: false,
          createdAt: nowDate,
        },
        ...prev.backlog,
      ],
    }));
    showToast('Added to backlog.');
  };

  const handleAddChapterToBacklog = (chapter: SyllabusChapter) => {
    const alreadyExists = data.backlog.some(
      (item) => !item.completed && item.linkedChapterId === chapter.id
    );
    if (alreadyExists) {
      showToast('This chapter is already in your pending backlog.');
      return;
    }
    const nowDate = getKolkataTodayKey();
    commit((prev) => ({
      ...prev,
      backlog: [
        {
          id: createId('bl'),
          title: `Complete #${chapter.order} ${chapter.title}`,
          subject: chapter.subject,
          notes: 'Added from syllabus tracker.',
          completed: false,
          createdAt: nowDate,
          linkedChapterId: chapter.id,
        },
        ...prev.backlog,
      ],
    }));
    showToast(`Added "${chapter.title}" to backlog.`);
  };

  const handleUpdateBacklog = (
    id: string,
    title: string,
    subject: SubjectId | 'general',
    notes: string
  ) => {
    commit((prev) => ({
      ...prev,
      backlog: prev.backlog.map((item) =>
        item.id === id ? { ...item, title, subject, notes } : item
      ),
    }));
    showToast('Backlog task updated.');
  };

  const handleToggleBacklog = (id: string) => {
    const nowDate = getKolkataTodayKey();
    commit((prev) => ({
      ...prev,
      backlog: prev.backlog.map((item) => {
        if (item.id !== id) return item;
        const nextDone = !item.completed;
        return {
          ...item,
          completed: nextDone,
          completedAt: nextDone ? nowDate : undefined,
        };
      }),
    }));
  };

  const handleDeleteBacklog = (id: string) => {
    commit((prev) => ({
      ...prev,
      backlog: prev.backlog.filter((item) => item.id !== id),
    }));
    showToast('Backlog task removed.');
  };

  // JSON Export & Import
  const handleExportJson = () => {
    const json = buildBackupJson(data);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sbi-clerk-study-backup-${getKolkataTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseAndValidateBackup(text);
      if (!result.ok) {
        showToast(result.error);
        return;
      }
      setPendingImport({ data: result.data, summary: result.summary });
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    commit(() => pendingImport.data);
    setPendingImport(null);
    showToast('Backup restored successfully.');
  };

  const pendingBacklogCount = getPendingBacklogCount(data, todayKey);

  return (
    <div className="app-shell">
      <Header
        route={route}
        theme={data.theme}
        savedFlash={savedFlash}
        pendingBacklogCount={pendingBacklogCount}
        onNavigate={navigate}
        onToggleTheme={handleToggleTheme}
        onExportJson={handleExportJson}
        onTriggerImport={() => fileInputRef.current?.click()}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        style={{ display: 'none' }}
        onChange={handleImportFile}
      />

      <main className="main-container">
        {route === 'today' && (
          <TodayView
            data={data}
            selectedDate={selectedDate}
            todayKey={todayKey}
            kolkataMinutes={kolkataMinutes}
            kolkataClock={kolkataClock}
            onSelectDate={setSelectedDate}
            onToggleSlot={handleToggleSlot}
            onUpdateDayNotes={handleUpdateDayNotes}
            onSetChapterStatus={handleSetChapterStatus}
            onNavigate={navigate}
          />
        )}

        {route === 'weekly' && (
          <WeeklyRoutineView
            data={data}
            weekMonday={weekMonday}
            todayKey={todayKey}
            onChangeWeek={setWeekMonday}
            onOpenDayInToday={(dateKey) => {
              setSelectedDate(dateKey);
              navigate('today');
            }}
          />
        )}

        {route === 'syllabus' && (
          <SyllabusView
            data={data}
            todayKey={todayKey}
            onSetChapterStatus={handleSetChapterStatus}
            onUpdateChapterNotes={handleUpdateChapterNotes}
            onAddChapterToBacklog={handleAddChapterToBacklog}
          />
        )}

        {route === 'mocks' && (
          <MockTestsView
            data={data}
            selectedDate={selectedDate}
            todayKey={todayKey}
            onSaveMock={handleSaveMock}
            onDeleteMock={handleDeleteMock}
          />
        )}

        {route === 'backlog' && (
          <BacklogView
            data={data}
            todayKey={todayKey}
            onAddBacklog={handleAddBacklog}
            onUpdateBacklog={handleUpdateBacklog}
            onToggleBacklog={handleToggleBacklog}
            onDeleteBacklog={handleDeleteBacklog}
            onSetChapterStatus={handleSetChapterStatus}
            onAddChapterToBacklog={handleAddChapterToBacklog}
          />
        )}
      </main>

      {pendingImport && (
        <ImportModal
          summary={pendingImport.summary}
          onCancel={() => setPendingImport(null)}
          onConfirm={handleConfirmImport}
        />
      )}

      {toastVisible && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
};

export default App;
