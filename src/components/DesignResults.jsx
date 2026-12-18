import React from 'react';
import { BeforeAfterCompare } from './BeforeAfterCompare';
import { AlertIcon, CheckIcon, RefreshIcon, SparklesIcon } from './Icons';

export function DesignResults({
  imageMeta,
  preferences,
  concept,
  isGenerating,
  errorMessage,
  onRegenerate,
  onEditPreferences,
  onStartAgain,
}) {
  const hasDimensions =
    Boolean(preferences.dimensions?.length) ||
    Boolean(preferences.dimensions?.width) ||
    Boolean(preferences.dimensions?.height);

  return (
    <section className="studio-card" aria-labelledby="results-heading">
      <div className="studio-card-head">
        <div>
          <span className="eyebrow">Step 4 of 4</span>
          <h2 id="results-heading">
            {concept ? concept.conceptTitle : 'Generating Your Design Concept'}
          </h2>
          <p>
            Explore your before-and-after comparison, curated palette guidance, and tailored
            furniture ideas based on your saved preferences.
          </p>
        </div>
        {concept && (
          <span className={concept.isSimulated ? 'badge-amber' : 'badge-sage'}>
            {concept.isSimulated ? 'Illustrative Example' : 'Live AI Output'} • Variation #
            {concept.variationIndex}
          </span>
        )}
      </div>

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <AlertIcon />
          <div>
            <strong>Concept generation issue:</strong> {errorMessage}
          </div>
        </div>
      )}

      {isGenerating ? (
        <div className="loading-panel" role="status" aria-live="polite">
          <div className="spinner-ring" />
          <strong>Composing your illustrative design concept…</strong>
          <span style={{ color: 'var(--text-slate)', fontSize: '0.92rem' }}>
            Harmonizing {preferences.style} styling with {preferences.palette} tones for your{' '}
            {preferences.roomType}.
          </span>
          <div className="loading-bars">
            <div className="shimmer-bar" />
            <div className="shimmer-bar" style={{ width: '78%' }} />
            <div className="shimmer-bar" style={{ width: '58%' }} />
          </div>
        </div>
      ) : (
        concept &&
        imageMeta && (
          <>
            <div className={`alert ${concept.isSimulated ? 'alert-warning' : 'alert-info'}`} role="note">
              <AlertIcon />
              <div>{concept.disclaimer}</div>
            </div>

            <BeforeAfterCompare
              originalUrl={imageMeta.previewUrl}
              fileName={imageMeta.fileName}
              concept={concept}
            />

            <div className="results-details-grid">
              {/* Saved Preferences Summary */}
              <div className="summary-box">
                <h3>Your Selected Preferences</h3>
                <dl className="meta-list">
                  <div className="meta-row">
                    <dt>Room Type</dt>
                    <dd>{preferences.roomType}</dd>
                  </div>
                  <div className="meta-row">
                    <dt>Design Style</dt>
                    <dd>{preferences.style}</dd>
                  </div>
                  <div className="meta-row">
                    <dt>Colour Palette</dt>
                    <dd>{preferences.palette}</dd>
                  </div>
                  <div className="meta-row">
                    <dt>Budget Tier</dt>
                    <dd>{preferences.budget}</dd>
                  </div>
                  <div className="meta-row">
                    <dt>Source Photo</dt>
                    <dd>{concept.sourceImageResolution}</dd>
                  </div>
                  {hasDimensions && (
                    <div className="meta-row">
                      <dt>Optional Room Size</dt>
                      <dd>
                        {preferences.dimensions.length || '—'} ×{' '}
                        {preferences.dimensions.width || '—'} {preferences.dimensions.unit}
                        {preferences.dimensions.height
                          ? ` (H: ${preferences.dimensions.height} ${preferences.dimensions.unit})`
                          : ''}
                      </dd>
                    </div>
                  )}
                  <div className="meta-row" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                    <dt>Furniture Priorities</dt>
                    <dd>
                      {preferences.furniture?.length
                        ? preferences.furniture.join(', ')
                        : 'Open to balanced recommendations'}
                    </dd>
                  </div>
                </dl>
                {preferences.notes && (
                  <p style={{ margin: '0.85rem 0 0', fontSize: '0.86rem', color: 'var(--text-slate)' }}>
                    <strong>Note:</strong> {preferences.notes}
                  </p>
                )}
              </div>

              {/* Illustrative Concept Breakdown */}
              <div className="summary-box">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    marginBottom: '0.65rem',
                  }}
                >
                  <h3 style={{ margin: 0 }}>
                    {concept.isSimulated ? 'Illustrative Concept Direction' : 'AI Concept Direction'}
                  </h3>
                  <span className="badge-sage">
                    <SparklesIcon size={13} />
                    {concept.isSimulated
                      ? 'Simulated Guide'
                      : concept.provider === 'cloudflare-workers-ai'
                        ? 'Cloudflare Workers AI'
                        : 'RoomRevive LoRA'}
                  </span>
                </div>

                <p style={{ margin: '0 0 0.7rem', fontSize: '0.9rem', color: 'var(--text-slate)' }}>
                  <strong>Materials &amp; Mood:</strong> {concept.materialDirection} (
                  {concept.paletteMood})
                </p>
                <p style={{ margin: '0 0 0.7rem', fontSize: '0.9rem', color: 'var(--text-slate)' }}>
                  <strong>Lighting Plan:</strong> {concept.lightingPlan}
                </p>
                <p style={{ margin: '0 0 0.9rem', fontSize: '0.9rem', color: 'var(--text-slate)' }}>
                  <strong>Budget Focus:</strong> {concept.budgetGuidance}
                </p>

                <strong style={{ fontSize: '0.92rem' }}>Suggested Concept Pieces:</strong>
                <ul className="furniture-rec-list">
                  {concept.recommendedPieces.map((piece) => (
                    <li key={piece} className="furniture-rec-item">
                      <span style={{ color: 'var(--sage-deep)', marginTop: 2 }}>
                        <CheckIcon size={15} />
                      </span>
                      <span>{piece}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )
      )}

      <div className="card-actions-footer">
        <div className="action-group">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onEditPreferences}
            disabled={isGenerating}
          >
            Adjust Preferences
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onStartAgain}
            disabled={isGenerating}
          >
            Start Again
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onRegenerate}
          disabled={isGenerating}
        >
          <RefreshIcon />
          Regenerate Concept
        </button>
      </div>
    </section>
  );
}
