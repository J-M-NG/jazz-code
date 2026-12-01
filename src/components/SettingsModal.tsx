import React, { useRef, useState } from 'react';
import { Download, Trash2, Upload, X } from 'lucide-react';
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

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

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
        setStatusMsg({ kind: 'ok', text: 'Progress restored successfully!' });
      } else {
        setStatusMsg({ kind: 'err', text: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="jc-modal-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="jc-modal jc-animate-in">
        <div className="jc-modal-header">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Settings &amp; Backup</h2>
          <button type="button" className="jc-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="jc-modal-section">
          <div className="jc-jump-bar" style={{ borderTop: 'none', paddingTop: 0 }}>
            <div className="jc-jump-text">
              <strong>Jump Anywhere</strong>
              Unlock all 40 lessons immediately
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={progress.jumpAnywhereEnabled}
              className="jc-switch"
              onClick={toggleJumpAnywhere}
            >
              <span className="jc-switch-thumb" />
            </button>
          </div>
        </div>

        <div className="jc-modal-section">
          <div className="jc-jump-bar" style={{ borderTop: 'none', paddingTop: 0 }}>
            <div className="jc-jump-text">
              <strong>Appearance</strong>
              Current theme: {progress.theme === 'dark' ? 'Dark' : 'Light'}
            </div>
            <button type="button" className="jc-btn jc-btn-secondary jc-btn-sm" onClick={toggleTheme}>
              Switch to {progress.theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>

        <div className="jc-modal-section">
          <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 6 }}>
            Local Backup (JSON)
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--jc-text-muted)', marginBottom: 12 }}>
            Jazz Code stores everything in your browser. Export a JSON file to move progress
            to another device.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="jc-btn jc-btn-secondary jc-btn-sm" onClick={handleExport}>
              <Download size={15} /> Export JSON
            </button>
            <button
              type="button"
              className="jc-btn jc-btn-secondary jc-btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} /> Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="jc-sr-only"
              onChange={handleFileChange}
            />
          </div>
          {statusMsg && (
            <p
              style={{
                marginTop: 10,
                fontSize: '0.82rem',
                color: statusMsg.kind === 'ok' ? 'var(--jc-primary)' : 'var(--jc-danger)',
              }}
            >
              {statusMsg.text}
            </p>
          )}
        </div>

        <div className="jc-modal-section">
          <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 6 }}>Reset Progress</div>
          {!confirmReset ? (
            <button
              type="button"
              className="jc-btn jc-btn-danger jc-btn-sm"
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 size={15} /> Reset All Progress
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--jc-danger)' }}>
                Clear XP, streak, and completed lessons?
              </span>
              <button
                type="button"
                className="jc-btn jc-btn-danger jc-btn-sm"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setStatusMsg({ kind: 'ok', text: 'Progress reset.' });
                }}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                className="jc-btn jc-btn-ghost jc-btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
