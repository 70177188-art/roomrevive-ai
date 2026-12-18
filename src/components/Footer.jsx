import React from 'react';
import { getServiceModeInfo } from '../services/designService';

export function Footer({ serviceMode }) {
  const mode = serviceMode || getServiceModeInfo();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong style={{ color: 'var(--text-charcoal)' }}>RoomRevive AI</strong> — Interactive
          Interior Design Studio built with React, Vite &amp; CSS.
        </div>
        <div>
          {mode.isDemoMode
            ? 'Running in Demo Mode (no AI backend configured) — simulated concepts are labeled as examples.'
            : `${mode.label} — ${mode.description}`}
        </div>
      </div>
    </footer>
  );
}
