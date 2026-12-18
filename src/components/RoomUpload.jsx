import React, { useRef, useState } from 'react';
import { SAMPLE_ROOMS } from '../data/designOptions';
import {
  loadSampleRoomImage,
  readRoomImageMetadata,
  validateRoomImageFile,
} from '../utils/imageUtils';
import { AlertIcon, ArrowRightIcon, RefreshIcon, UploadIcon } from './Icons';

export function RoomUpload({ imageMeta, onImageLoaded, onClearImage, onNext }) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleFile = async (file) => {
    setErrorMessage('');
    const validation = validateRoomImageFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error);
      return;
    }

    setIsReading(true);
    try {
      const metadata = await readRoomImageMetadata(file);
      onImageLoaded(metadata);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to load that image. Please try another file.');
    } finally {
      setIsReading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleSampleClick = async (sample) => {
    setErrorMessage('');
    setIsReading(true);
    try {
      const metadata = await loadSampleRoomImage(sample.url, sample.label);
      onImageLoaded(metadata, sample.defaultRoomType);
    } catch (err) {
      setErrorMessage(err.message || 'Could not load sample room.');
    } finally {
      setIsReading(false);
    }
  };

  const handleContinue = () => {
    if (!imageMeta) {
      setErrorMessage('Please upload a room photo (or pick a sample room) before continuing.');
      return;
    }
    setErrorMessage('');
    onNext();
  };

  return (
    <section className="studio-card" aria-labelledby="upload-heading">
      <div className="studio-card-head">
        <div>
          <span className="eyebrow">Step 1 of 4</span>
          <h2 id="upload-heading">Upload Your Room Photo</h2>
          <p>
            Select a clear, well-lit photograph of your room. Supported formats are{' '}
            <strong>JPG</strong>, <strong>PNG</strong>, and <strong>WEBP</strong> (up to 15 MB).
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <AlertIcon />
          <div>
            <strong>Upload issue:</strong> {errorMessage}
          </div>
        </div>
      )}

      {/* Hidden reusable file input so both dropzone and "Change Image" button use it */}
      <input
        ref={fileInputRef}
        id="room-file-input"
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handleInputChange}
      />

      {isReading ? (
        <div className="loading-panel" role="status" aria-live="polite">
          <div className="spinner-ring" />
          <strong>Reading your room photograph…</strong>
          <span style={{ color: 'var(--text-slate)', fontSize: '0.92rem' }}>
            Inspecting image dimensions and natural color tones locally in your browser.
          </span>
        </div>
      ) : !imageMeta ? (
        <>
          <div
            role="button"
            tabIndex={0}
            className={`upload-dropzone ${isDragging ? 'dragging' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            aria-label="Upload room photograph. Click or drag and drop a JPG, PNG, or WEBP file."
          >
            <div className="upload-icon-circle">
              <UploadIcon size={26} />
            </div>
            <h3>Drag &amp; drop your room photo here</h3>
            <p>Or click to browse from your computer or phone (JPG, PNG, WEBP)</p>
            <span className="btn btn-primary btn-sm">Choose Room Image</span>
          </div>

          <div className="sample-rooms-bar">
            <div style={{ fontSize: '0.9rem', color: 'var(--text-slate)' }}>
              <strong style={{ color: 'var(--text-charcoal)' }}>Testing as a beginner?</strong> Try
              the full workflow using a built-in sample photo:
            </div>
            <div className="sample-rooms-actions">
              {SAMPLE_ROOMS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleSampleClick(sample)}
                >
                  Use {sample.label}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="upload-preview-grid">
          <div className="preview-frame">
            <img src={imageMeta.previewUrl} alt={`Uploaded room preview: ${imageMeta.fileName}`} />
          </div>

          <div className="meta-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '1rem' }}>Uploaded Preview</strong>
              <span className="badge-sage">Ready</span>
            </div>

            <dl className="meta-list">
              <div className="meta-row">
                <dt>File</dt>
                <dd>{imageMeta.fileName}</dd>
              </div>
              <div className="meta-row">
                <dt>Image Dimensions</dt>
                <dd>
                  {imageMeta.width} × {imageMeta.height} px
                </dd>
              </div>
              <div className="meta-row">
                <dt>Orientation</dt>
                <dd>
                  {imageMeta.orientation} ({imageMeta.aspectRatioLabel})
                </dd>
              </div>
              <div className="meta-row">
                <dt>Format &amp; Size</dt>
                <dd>
                  {imageMeta.mimeType.replace('image/', '').toUpperCase()} •{' '}
                  {imageMeta.fileSizeLabel}
                </dd>
              </div>
            </dl>

            <div className="action-group">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <RefreshIcon size={15} />
                Change Image
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClearImage}>
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card-actions-footer">
        <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          Photos stay locally in your browser during this prototype session.
        </span>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleContinue}
          disabled={isReading}
        >
          Continue to Preferences
          <ArrowRightIcon />
        </button>
      </div>
    </section>
  );
}
