import React from 'react';
import { BackupImportSummary } from '../utils/storage';

interface ImportModalProps {
  summary: BackupImportSummary;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  summary,
  onCancel,
  onConfirm,
}) => {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="import-modal-title">
      <div className="modal-card">
        <h2 id="import-modal-title">Restore Backup</h2>
        <p className="muted">
          Importing this JSON backup will replace your current locally saved study progress with:
        </p>
        <ul className="import-summary-list">
          <li><strong>{summary.chaptersTracked}</strong> tracked syllabus chapters</li>
          <li><strong>{summary.mocksCount}</strong> mock test records</li>
          <li><strong>{summary.backlogCount}</strong> backlog tasks</li>
          <li><strong>{summary.daysLogged}</strong> daily checklist entries</li>
        </ul>
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn primary" onClick={onConfirm}>
            Restore Backup
          </button>
        </div>
      </div>
    </div>
  );
};
