import React, { useEffect, useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import type { ThemePreference } from '../types/progress';
import { ALL_LESSONS } from '../data/units';
import { useProgress } from '../state/ProgressContext';
import { exportProgressJson, parseImportedProgress } from '../state/storage';

interface SettingsModalProps {
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const { progress, setTheme, importProgress, resetProgress } = useProgress();

  const masteredCount = ALL_LESSONS.filter(
    (l) => progress.lessonStatus[l.id] === 'mastered'
  ).length;
  const readCount = ALL_LESSONS.filter(
    (l) =>
      progress.lessonStatus[l.id] === 'read' ||
      progress.lessonStatus[l.id] === 'mastered' ||
      progress.completedLessonIds.includes(l.id)
  ).length;

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jazz-code-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ kind: 'ok', text: 'Backup downloaded as JSON.' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseImportedProgress(text);
      if (result.ok) {
        importProgress(result.progress);
        setStatusMsg({ kind: 'ok', text: 'Progress restored.' });
      } else {
        setStatusMsg({ kind: 'err', text: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <dialog
      ref={dialogRef}
      className="jm-dialog"
      aria-labelledby="jc-settings-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="jm-dialog__header">
        <h2 id="jc-settings-title" className="jm-dialog__title">
          Backup and preferences
        </h2>
        <button type="button" className="jm-dialog__close" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="jm-dialog__body jm-stack">
        <div className="jm-stack jm-stack--tight">
          <strong>Reading progress</strong>
          <p className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-sm)', margin: 0 }}>
            {readCount} of {ALL_LESSONS.length} chapters read · {masteredCount} of{' '}
            {ALL_LESSONS.length} mastered
          </p>
        </div>

        <div
          className="jm-field"
          style={{
            paddingTop: 'var(--jm-space-3)',
            borderTop: 'var(--jm-border-width) solid var(--jm-colour-border)',
          }}
        >
          <label className="jm-label" htmlFor="jc-theme-select">
            Appearance
          </label>
          <select
            id="jc-theme-select"
            className="jm-select"
            value={progress.theme}
            onChange={(e) => setTheme(e.target.value as ThemePreference)}
          >
            <option value="system">Follow system setting</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>

        <div
          className="jm-stack jm-stack--tight"
          style={{
            paddingTop: 'var(--jm-space-3)',
            borderTop: 'var(--jm-border-width) solid var(--jm-colour-border)',
          }}
        >
          <strong>Local backup (JSON)</strong>
          <p className="jm-secondary-text" style={{ fontSize: 'var(--jm-font-size-sm)', margin: 0 }}>
            Jazz Code has no accounts or backend. Export a JSON file to back up or transfer
            your reading history.
          </p>
          <div className="jm-cluster">
            <button
              type="button"
              className="jm-button jm-button--secondary"
              onClick={handleExport}
            >
              <Download size={15} aria-hidden="true" /> Export JSON
            </button>
            <button
              type="button"
              className="jm-button jm-button--secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} aria-hidden="true" /> Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="jm-visually-hidden"
              onChange={handleFileChange}
            />
          </div>
          {statusMsg && (
            <div
              className={`jm-banner ${
                statusMsg.kind === 'ok' ? 'jm-banner--success' : 'jm-banner--error'
              }`}
              role="alert"
            >
              <p style={{ margin: 0 }}>{statusMsg.text}</p>
            </div>
          )}
        </div>

        <div
          className="jm-stack jm-stack--tight"
          style={{
            paddingTop: 'var(--jm-space-3)',
            borderTop: 'var(--jm-border-width) solid var(--jm-colour-border)',
          }}
        >
          <strong>Reset reading history</strong>
          {!confirmReset ? (
            <div>
              <button
                type="button"
                className="jm-button jm-button--warning"
                onClick={() => setConfirmReset(true)}
              >
                <Trash2 size={15} aria-hidden="true" /> Clear local history
              </button>
            </div>
          ) : (
            <div className="jm-cluster">
              <span style={{ fontSize: 'var(--jm-font-size-sm)', color: 'var(--jm-colour-error-text)' }}>
                Clear chapter progress and review schedule?
              </span>
              <button
                type="button"
                className="jm-button jm-button--warning"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setStatusMsg({ kind: 'ok', text: 'History cleared.' });
                }}
              >
                Confirm clear
              </button>
              <button
                type="button"
                className="jm-button jm-button--ghost"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="jm-dialog__footer">
        <button type="button" className="jm-button jm-button--secondary" onClick={onClose}>
          Done
        </button>
      </div>
    </dialog>
  );
};
