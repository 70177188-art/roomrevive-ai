import React, { useState } from 'react';
import { CompareArrowsIcon } from './Icons';

export function BeforeAfterCompare({ originalUrl, fileName, concept }) {
  const [viewMode, setViewMode] = useState('slider'); // 'slider' | 'side-by-side'
  const [splitPercent, setSplitPercent] = useState(52);

  const hasLiveAiImage = Boolean(concept.generatedImageUrl) && !concept.isSimulated;
  const afterSrc = hasLiveAiImage ? concept.generatedImageUrl : originalUrl;
  const { filterCss, washColor, swatches } = concept.previewTreatment;

  const renderConceptOverlay = () => (
    <>
      {!hasLiveAiImage && (
        <div
          className="compare-after-wash"
          style={{ backgroundColor: washColor, mixBlendMode: 'soft-light' }}
        />
      )}
      <div className="compare-mood-overlay">
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <span className="compare-label-pill right">
            {hasLiveAiImage ? 'AI Redesigned Concept' : 'Illustrative Concept Example'}
          </span>
        </div>
        <div className="concept-swatch-strip">
          <span>{hasLiveAiImage ? 'Target Palette:' : 'Applied Palette:'}</span>
          {swatches.map((hex) => (
            <span
              key={hex}
              className="swatch-dot"
              style={{ width: 16, height: 16, backgroundColor: hex }}
            />
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div>
      <div className="compare-toolbar">
        <div>
          <strong style={{ fontSize: '1.02rem' }}>Before &amp; After Comparison</strong>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-slate)' }}>
            {hasLiveAiImage
              ? 'Compare your original photograph with the live AI-generated RoomRevive LoRA redesign.'
              : 'Compare your original photograph with the simulated style & palette concept preview.'}
          </div>
        </div>

        <div className="filter-pills" role="group" aria-label="Comparison layout toggle">
          <button
            type="button"
            className={`filter-pill ${viewMode === 'slider' ? 'active' : ''}`}
            onClick={() => setViewMode('slider')}
          >
            Interactive Slider
          </button>
          <button
            type="button"
            className={`filter-pill ${viewMode === 'side-by-side' ? 'active' : ''}`}
            onClick={() => setViewMode('side-by-side')}
          >
            Side-by-Side
          </button>
        </div>
      </div>

      {viewMode === 'slider' ? (
        <div>
          <div className="compare-slider-box">
            {/* Base layer: Original Image */}
            <div className="compare-layer">
              <img src={originalUrl} alt={`Original room: ${fileName}`} />
              <span className="compare-label-pill">Original Photo</span>
            </div>

            {/* Clipped overlay layer: Live AI Image or Illustrative Concept Preview */}
            <div
              className="compare-layer"
              style={{ clipPath: `inset(0 0 0 ${splitPercent}%)` }}
            >
              <img
                src={afterSrc}
                alt={`${hasLiveAiImage ? 'AI redesigned' : 'Illustrative'} concept for ${fileName}`}
                style={{ filter: hasLiveAiImage ? 'none' : filterCss }}
              />
              {renderConceptOverlay()}
            </div>

            {/* Vertical divider */}
            <div className="compare-divider" style={{ left: `${splitPercent}%` }}>
              <div className="compare-handle" aria-hidden="true">
                <CompareArrowsIcon size={17} />
              </div>
            </div>
          </div>

          <label className="sr-only" htmlFor="compare-range">
            Slide to compare original photo and design concept
          </label>
          <input
            id="compare-range"
            type="range"
            min="5"
            max="95"
            value={splitPercent}
            onChange={(e) => setSplitPercent(Number(e.target.value))}
            className="compare-range-input"
          />
        </div>
      ) : (
        <div className="compare-side-by-side">
          <div className="compare-pane">
            <span className="compare-label-pill">Original Photo</span>
            <img src={originalUrl} alt={`Original room: ${fileName}`} />
          </div>

          <div className="compare-pane">
            <img
              src={afterSrc}
              alt={`${hasLiveAiImage ? 'AI redesigned' : 'Illustrative'} concept for ${fileName}`}
              style={{ filter: hasLiveAiImage ? 'none' : filterCss }}
            />
            {renderConceptOverlay()}
          </div>
        </div>
      )}
    </div>
  );
}
