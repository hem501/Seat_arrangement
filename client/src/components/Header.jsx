import React, { useState } from 'react';
import {
  Layers,
  Settings2,
} from 'lucide-react';
import { getApiBase } from '../api';
import ApiConfigModal from './ApiConfigModal';

export default function Header({ dbStatus, onStartTour, onRefreshMeta }) {
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const activeBase = getApiBase();

  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <>
      <header className="app-header no-print">
        {/* Main Header Row */}
        <div className="header-main-row">
          {/* College Crest & Title */}
          <div className="brand-section" id="tour-brand">
            <div className="brand-icon-wrapper">
              <img src="/college-logo.png" alt="VPPCOE Logo" className="brand-crest-img" />
            </div>
            <div className="brand-text-block">
              <div className="brand-crest-sub">
                VASANTDADA PATIL PRATISHTHAN'S COLLEGE OF ENGINEERING & VISUAL ARTS
              </div>
              <h1 className="brand-title">Automated Exam Seating Arrangement Portal</h1>
              <p className="brand-subtitle">
                Office of the Controller of Examinations &bull; Seating Management System
              </p>
            </div>
          </div>

          {/* Right Administrative Tools */}
          <div className="header-status">
            <button
              onClick={() => setConfigModalOpen(true)}
              className="settings-link-btn"
              title="Configure API Base URL or test backend connection"
            >
              <Settings2 size={15} />
              <span>System Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Render / API Settings Modal */}
      <ApiConfigModal
        isOpen={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
        onConfigSaved={() => {
          if (onRefreshMeta) onRefreshMeta();
        }}
      />
    </>
  );
}
