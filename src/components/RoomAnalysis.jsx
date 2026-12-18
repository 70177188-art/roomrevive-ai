import React from 'react';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, SparklesIcon } from './Icons';

export function RoomAnalysis({
  imageMeta,
  analysis,
  isAnalyzing,
  errorMessage,
  onRetryAnalysis,
  onBack,
  onGenerate,
}) {
  return (
    <section className="studio-card" aria-labelledby="analysis-heading">
      <div className="studio-card-head">
        <div>
          <span className="eyebrow">Step 3 of 4</span>
          <h2 id="analysis-heading">Room Analysis &amp; Photo Inspection</h2>
          <p>
            Review the real pixel dimensions and tone profile read from your photograph, paired
            with clearly labeled simulated interior insights.
          </p>
        </div>
        {analysis && (
          <span className={analysis.isSimulated ? 'badge-amber' : 'badge-sage'}>
            {analysis.isSimulated ? 'Simulated AI Insights' : 'Live AI Pre-Analysis'}
          </span>
        )}
      </div>

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <AlertIcon />
          <div style={{ flex: 1 }}>
            <strong>Analysis error:</strong> {errorMessage}
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRetryAnalysis}>
            Retry
          </button>
        </div>
      )}

      {isAnalyzing ? (
        <div className="loading-panel" role="status" aria-live="polite">
          <div className="spinner-ring" />
          <strong>Inspecting your room photograph…</strong>
          <span style={{ color: 'var(--text-slate)', fontSize: '0.92rem' }}>
            Reading image resolution, brightness balance, and building simulated style notes.
          </span>
          <div className="loading-bars">
            <div className="shimmer-bar" />
            <div className="shimmer-bar" style={{ width: '82%' }} />
            <div className="shimmer-bar" style={{ width: '64%' }} />
          </div>
        </div>
      ) : (
        analysis &&
        imageMeta && (
          <>
            <div className={`alert ${analysis.isSimulated ? 'alert-warning' : 'alert-info'}`} role="note">
              <AlertIcon />
              <div>
                <strong>
                  {analysis.isSimulated ? 'Demo Mode Notice:' : 'Measurement Accuracy Note:'}
                </strong>{' '}
                {analysis.isSimulated
                  ? 'This panel displays real pixel dimensions from your uploaded image alongside simulated AI interior insights. '
                  : 'Connected to RoomRevive LoRA pre-analysis with real pixel metadata from your uploaded photo. '}
                {analysis.measurementDisclaimer}
              </div>
            </div>

            <div className="analysis-grid">
              <div>
                <div className="preview-frame">
                  <img
                    src={imageMeta.previewUrl}
                    alt={`Room under analysis: ${imageMeta.fileName}`}
                  />
                </div>

                <div className="meta-panel" style={{ marginTop: '1rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <strong>Measured Photo Details</strong>
                    <span className="badge-sage">From File</span>
                  </div>

                  <dl className="meta-list">
                    <div className="meta-row">
                      <dt>Image Dimensions</dt>
                      <dd>{analysis.imageSpecs.resolution}</dd>
                    </div>
                    <div className="meta-row">
                      <dt>Orientation &amp; Ratio</dt>
                      <dd>
                        {analysis.imageSpecs.orientation} ({analysis.imageSpecs.aspectRatio})
                      </dd>
                    </div>
                    <div className="meta-row">
                      <dt>Photo Luminance</dt>
                      <dd>{analysis.imageSpecs.brightness}</dd>
                    </div>
                    <div className="meta-row" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                      <dt>Sampled Photo Tones</dt>
                      <dd>
                        <span className="swatch-row" style={{ marginBottom: 0, justifyContent: 'flex-end' }}>
                          {analysis.imageSpecs.sampledPalette.map((hex) => (
                            <span
                              key={hex}
                              className="swatch-dot"
                              title={hex}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div>
                <h3 style={{ margin: '0 0 0.9rem', fontSize: '1.12rem' }}>
                  Room Analysis Panel
                </h3>
                <div className="insight-cards">
                  {analysis.simulatedInsights.map((insight) => (
                    <article key={insight.title} className="insight-card">
                      <div className="insight-card-head">
                        <strong>{insight.title}</strong>
                        <span className={analysis.isSimulated ? 'badge-amber' : 'badge-sage'}>
                          {insight.tag}
                        </span>
                      </div>
                      <p>{insight.detail}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </>
        )
      )}

      <div className="card-actions-footer">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBack}
          disabled={isAnalyzing}
        >
          <ArrowLeftIcon />
          Edit Preferences
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onGenerate}
          disabled={isAnalyzing || !analysis}
        >
          <SparklesIcon size={17} />
          Generate Design Concept
          <ArrowRightIcon />
        </button>
      </div>
    </section>
  );
}
