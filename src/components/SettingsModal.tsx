import React, { useEffect, useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { useProgress } from '../state/ProgressContext';
import { exportProgressJson, parseImportedProgress } from '../state/storage';

interface SettingsModalProps {
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const {
    progress,
    toggleJumpAnywhere,
    toggleTheme,
    importProgress,
    resetProgress,
  } = useProgress();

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
        setStatusMsg({ kind: 'ok', text: 'Progress restored successfully.' });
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
          Settings and backup
        </h2>
        <button type="button" className="jm-dialog__close" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="jm-dialog__body jm-stack">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--jm-space-3)',
          }}
        >
          <div>
            <strong>Jump anywhere</strong>
            <div className="jm-secondary-text" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
              Unlock all 40 lessons immediately
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={progress.jumpAnywhereEnabled}
            aria-label="Toggle jump anywhere"
            className="jm-switch"
            onClick={toggleJumpAnywhere}
          >
            <span className="jm-switch__thumb" />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--jm-space-3)',
            paddingTop: 'var(--jm-space-3)',
            borderTop: 'var(--jm-border-width) solid var(--jm-colour-border)',
          }}
        >
          <div>
            <strong>Appearance</strong>
            <div className="jm-secondary-text" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
              Current theme: {progress.theme === 'dark' ? 'Dark' : 'Light'}
            </div>
          </div>
          <button
            type="button"
            className="jm-button jm-button--secondary"
            onClick={toggleTheme}
          >
            Switch to {progress.theme === 'dark' ? 'light' : 'dark'}
          </button>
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
            Jazz Code stores everything in your browser. Export a JSON file to move progress
            to another device.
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
          <strong>Reset progress</strong>
          {!confirmReset ? (
            <div>
              <button
                type="button"
                className="jm-button jm-button--warning"
                onClick={() => setConfirmReset(true)}
              >
                <Trash2 size={15} aria-hidden="true" /> Reset all progress
              </button>
            </div>
          ) : (
            <div className="jm-cluster">
              <span style={{ fontSize: 'var(--jm-font-size-sm)', color: 'var(--jm-colour-error-text)' }}>
                Clear XP, streak, and completed lessons?
              </span>
              <button
                type="button"
                className="jm-button jm-button--warning"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setStatusMsg({ kind: 'ok', text: 'Progress reset.' });
                }}
              >
                Confirm reset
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
