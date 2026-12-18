import React, { useState } from 'react';
import { GALLERY_ITEMS, HOW_IT_WORKS_STEPS } from '../data/designOptions';
import { ArrowRightIcon, SparklesIcon } from './Icons';

const STYLE_FILTERS = ['All', 'Modern', 'Minimalist', 'Luxury', 'Scandinavian', 'Bohemian'];

export function HomeSection({ onStartDesigning, onSelectGalleryStyle }) {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [beforeModeIds, setBeforeModeIds] = useState({});

  const visibleGallery =
    selectedFilter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.style === selectedFilter);

  const toggleGalleryBefore = (id) => {
    setBeforeModeIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <>
      {/* 1. HERO SECTION */}
      <section id="home" className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div>
              <span className="eyebrow">
                <SparklesIcon size={14} />
                Interactive AI Concept Prototype
              </span>

              <h1 className="heading-display hero-heading">
                Your Space, <em>Reimagined.</em>
              </h1>

              <p className="hero-subtitle">
                Upload a photo of any room, choose your preferred aesthetic, palette, and budget,
                and preview how AI-guided interior design can harmonize lighting, furniture, and
                materials—all inside a calm, interactive concept studio.
              </p>

              <div className="hero-cta-row">
                <button type="button" className="btn btn-primary" onClick={onStartDesigning}>
                  Start Designing
                  <ArrowRightIcon />
                </button>
                <a href="#gallery" className="btn btn-secondary">
                  Explore Gallery
                </a>
              </div>

              <div className="hero-trust-row">
                <div className="hero-stat">
                  <strong>5 Curated Styles</strong>
                  <span>Modern to Bohemian</span>
                </div>
                <div className="hero-stat">
                  <strong>Real Photo Inspection</strong>
                  <span>Dimensions &amp; pixel palette</span>
                </div>
                <div className="hero-stat">
                  <strong>Prototype Mode</strong>
                  <span>Clearly labeled example previews</span>
                </div>
              </div>
            </div>

            {/* Attractive Interior Design Showcase */}
            <div className="hero-showcase" aria-label="Interior design showcase">
              <div className="showcase-card showcase-card-tall">
                <img
                  src="./images/hero-living-room.jpg"
                  alt="Warm ivory and sage green modern organic living room showcase"
                />
                <div className="showcase-caption">
                  <div>
                    <strong>Warm Ivory &amp; Sage Lounge</strong>
                    <span>Modern Organic • Example Showcase</span>
                  </div>
                  <span className="badge-sage">Living Room</span>
                </div>
              </div>

              <div className="showcase-stack">
                <div className="showcase-card showcase-card-small">
                  <img
                    src="./images/gallery-bedroom-after.jpg"
                    alt="Scandinavian minimalist bedroom with warm ivory linen and light oak"
                  />
                  <div className="showcase-caption">
                    <div>
                      <strong>Nordic Calm Suite</strong>
                      <span>Scandinavian</span>
                    </div>
                    <span className="badge-sage">Bedroom</span>
                  </div>
                </div>

                <div className="showcase-card showcase-card-small">
                  <img
                    src="./images/gallery-kitchen-after.jpg"
                    alt="Contemporary sage green kitchen with ivory marble island"
                  />
                  <div className="showcase-caption">
                    <div>
                      <strong>Sage &amp; Ivory Kitchen</strong>
                      <span>Luxury Contemporary</span>
                    </div>
                    <span className="badge-sage">Kitchen</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="section-band section-band-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">How it Works</span>
              <h2 className="heading-section" style={{ marginTop: '0.65rem' }}>
                Four thoughtful steps from photo to concept
              </h2>
              <p className="section-subtitle">
                RoomRevive AI pairs real client-side photo inspection with clearly labeled
                simulated design guidance, keeping the workflow ready for future AI APIs.
              </p>
            </div>
            <button type="button" className="btn btn-secondary" onClick={onStartDesigning}>
              Try the Studio
              <ArrowRightIcon />
            </button>
          </div>

          <div className="steps-grid">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <article key={item.step} className="step-card">
                <div className="step-num">{item.step}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. GALLERY SECTION */}
      <section id="gallery" className="section-band">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Inspiration</span>
              <h2 className="heading-section" style={{ marginTop: '0.65rem' }}>
                Interior Design Gallery
              </h2>
              <p className="section-subtitle">
                Browse illustrative before-and-after examples across styles. Toggle any card to
                compare states or launch that style directly in the studio.
              </p>
            </div>

            <div className="filter-pills" role="tablist" aria-label="Filter gallery by style">
              {STYLE_FILTERS.map((style) => (
                <button
                  key={style}
                  type="button"
                  role="tab"
                  aria-selected={selectedFilter === style}
                  className={`filter-pill ${selectedFilter === style ? 'active' : ''}`}
                  onClick={() => setSelectedFilter(style)}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="gallery-grid">
            {visibleGallery.map((item) => {
              const showingBefore = Boolean(beforeModeIds[item.id]);
              const activeSrc = showingBefore ? item.beforeImage : item.image;
              const activeFilter = showingBefore && item.beforeFilter ? item.beforeFilter : 'none';

              return (
                <article key={item.id} className="gallery-card">
                  <div className="gallery-media">
                    <img
                      src={activeSrc}
                      alt={`${item.title} (${showingBefore ? 'Before example' : 'Illustrative concept'})`}
                      style={{ filter: activeFilter }}
                    />
                    <div className="gallery-badge-row">
                      <span className="pill-dark">
                        {showingBefore ? 'Before Example' : `${item.style} • Example`}
                      </span>
                      <button
                        type="button"
                        className="gallery-toggle-btn"
                        onClick={() => toggleGalleryBefore(item.id)}
                      >
                        {showingBefore ? 'View Concept' : 'View Before'}
                      </button>
                    </div>
                  </div>

                  <div className="gallery-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span className="badge-sage">{item.roomType}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {item.palette}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                    <div className="gallery-meta">
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Illustrative Concept
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onSelectGalleryStyle(item)}
                      >
                        Try This Style
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
