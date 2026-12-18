import React from 'react';
import { getServiceModeInfo } from '../services/designService';

export function Footer() {
  const serviceMode = getServiceModeInfo();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong style={{ color: 'var(--text-charcoal)' }}>RoomRevive AI</strong> — Interactive
          Interior Design Studio built with React, Vite &amp; CSS.
        </div>
        <div>
          {serviceMode.isDemoMode
            ? 'Running in Demo Mode (no backend connected) — simulated concepts are labeled as examples.'
            : 'External AI service endpoint configured.'}
        </div>
      </div>
    </footer>
  );
}
