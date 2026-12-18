import React, { useState } from 'react';
import { BrandArchIcon, CloseIcon, MenuIcon, SparklesIcon } from './Icons';

export function Navbar({ activeSection, inStudio, onNavigate, onStartDesigning }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (target) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-inner">
          <button
            type="button"
            className="brand-logo"
            onClick={() => handleLinkClick('home')}
            aria-label="RoomRevive AI Home"
          >
            <span className="brand-mark">
              <BrandArchIcon size={21} />
            </span>
            <span>
              <span className="brand-title">RoomRevive AI</span>
              <span className="brand-tag">Interior Concept Studio</span>
            </span>
          </button>

          <nav className="nav-links" aria-label="Primary navigation">
            <button
              type="button"
              className={`nav-link ${!inStudio && activeSection === 'home' ? 'active' : ''}`}
              onClick={() => handleLinkClick('home')}
            >
              Home
            </button>
            <button
              type="button"
              className={`nav-link ${!inStudio && activeSection === 'how-it-works' ? 'active' : ''}`}
              onClick={() => handleLinkClick('how-it-works')}
            >
              How it Works
            </button>
            <button
              type="button"
              className={`nav-link ${!inStudio && activeSection === 'gallery' ? 'active' : ''}`}
              onClick={() => handleLinkClick('gallery')}
            >
              Gallery
            </button>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setMobileOpen(false);
                onStartDesigning();
              }}
            >
              <SparklesIcon size={16} />
              {inStudio ? 'Design Studio' : 'Start Designing'}
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <nav
          className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            className={`nav-link ${!inStudio && activeSection === 'home' ? 'active' : ''}`}
            onClick={() => handleLinkClick('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={`nav-link ${!inStudio && activeSection === 'how-it-works' ? 'active' : ''}`}
            onClick={() => handleLinkClick('how-it-works')}
          >
            How it Works
          </button>
          <button
            type="button"
            className={`nav-link ${!inStudio && activeSection === 'gallery' ? 'active' : ''}`}
            onClick={() => handleLinkClick('gallery')}
          >
            Gallery
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setMobileOpen(false);
              onStartDesigning();
            }}
          >
            <SparklesIcon size={16} />
            Start Designing
          </button>
        </nav>
      </div>
    </header>
  );
}
