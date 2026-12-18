import React, { useState } from 'react';
import {
  BUDGET_TIERS,
  COLOR_PALETTES,
  DESIGN_STYLES,
  FURNITURE_OPTIONS,
  ROOM_TYPES,
} from '../data/designOptions';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon } from './Icons';

export function RoomPreferences({ preferences, onChange, onBack, onNext }) {
  const [errorMessage, setErrorMessage] = useState('');

  const updateField = (field, value) => {
    setErrorMessage('');
    onChange({
      ...preferences,
      [field]: value,
    });
  };

  const toggleFurniture = (item) => {
    setErrorMessage('');
    const current = preferences.furniture || [];
    const exists = current.includes(item);
    const updated = exists ? current.filter((x) => x !== item) : [...current, item];
    onChange({
      ...preferences,
      furniture: updated,
    });
  };

  const updateDimension = (dimKey, value) => {
    setErrorMessage('');
    onChange({
      ...preferences,
      dimensions: {
        ...preferences.dimensions,
        [dimKey]: value,
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!preferences.roomType) {
      setErrorMessage('Please select a Room Type before continuing.');
      return;
    }
    if (!preferences.style) {
      setErrorMessage('Please choose a Design Style before continuing.');
      return;
    }
    if (!preferences.palette) {
      setErrorMessage('Please pick a Colour Palette before continuing.');
      return;
    }
    if (!preferences.budget) {
      setErrorMessage('Please select a Budget tier before continuing.');
      return;
    }

    const { length, width, height } = preferences.dimensions;
    const numericDims = [
      { label: 'Length', val: length },
      { label: 'Width', val: width },
      { label: 'Ceiling Height', val: height },
    ];
    for (const dim of numericDims) {
      if (dim.val !== '' && (Number.isNaN(Number(dim.val)) || Number(dim.val) <= 0)) {
        setErrorMessage(
          `Optional ${dim.label} must be a positive number (or leave it blank if unknown).`
        );
        return;
      }
    }

    setErrorMessage('');
    onNext();
  };

  return (
    <section className="studio-card" aria-labelledby="preferences-heading">
      <div className="studio-card-head">
        <div>
          <span className="eyebrow">Step 2 of 4</span>
          <h2 id="preferences-heading">Tailor Your Room Preferences</h2>
          <p>
            Choose your room category, interior aesthetic, colour palette, furniture priorities,
            and budget. Everything is saved in app state for analysis and concept generation.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <AlertIcon />
          <div>
            <strong>Please check your selections:</strong> {errorMessage}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Room Type */}
        <div className="pref-section">
          <div className="pref-label">
            <h3>1. Room Type</h3>
            <span>Required</span>
          </div>
          <div className="option-grid-4">
            {ROOM_TYPES.map((room) => {
              const selected = preferences.roomType === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  className={`choice-card ${selected ? 'selected' : ''}`}
                  onClick={() => updateField('roomType', room.id)}
                  aria-pressed={selected}
                >
                  <strong>{room.label}</strong>
                  <span>{room.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Style */}
        <div className="pref-section">
          <div className="pref-label">
            <h3>2. Interior Style</h3>
            <span>Required</span>
          </div>
          <div className="option-grid-5">
            {DESIGN_STYLES.map((style) => {
              const selected = preferences.style === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  className={`choice-card ${selected ? 'selected' : ''}`}
                  onClick={() => updateField('style', style.id)}
                  aria-pressed={selected}
                >
                  <strong>{style.label}</strong>
                  <span>{style.tagline}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Colour Palette */}
        <div className="pref-section">
          <div className="pref-label">
            <h3>3. Colour Palette</h3>
            <span>Required</span>
          </div>
          <div className="option-grid-3">
            {COLOR_PALETTES.map((palette) => {
              const selected = preferences.palette === palette.id;
              return (
                <button
                  key={palette.id}
                  type="button"
                  className={`choice-card ${selected ? 'selected' : ''}`}
                  onClick={() => updateField('palette', palette.id)}
                  aria-pressed={selected}
                >
                  <div className="swatch-row" aria-hidden="true">
                    {palette.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="swatch-dot"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <strong>{palette.label}</strong>
                  <span>{palette.mood}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Furniture Preferences */}
        <div className="pref-section">
          <div className="pref-label">
            <h3>4. Furniture &amp; Decor Preferences</h3>
            <span>Select any that matter to you</span>
          </div>
          <div className="chip-group">
            {FURNITURE_OPTIONS.map((item) => {
              const selected = (preferences.furniture || []).includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  className={`pref-chip ${selected ? 'selected' : ''}`}
                  onClick={() => toggleFurniture(item)}
                  aria-pressed={selected}
                >
                  {selected && <CheckIcon size={14} />}
                  {item}
                </button>
              );
            })}
          </div>

          <div className="field-group" style={{ marginTop: '1rem' }}>
            <label htmlFor="custom-notes">Additional Furniture or Lifestyle Notes (Optional)</label>
            <input
              id="custom-notes"
              type="text"
              className="text-input"
              placeholder="e.g., Pet-friendly fabrics, keep existing oak floor, cozy reading corner…"
              value={preferences.notes || ''}
              onChange={(e) => updateField('notes', e.target.value)}
            />
          </div>
        </div>

        {/* Budget Selection */}
        <div className="pref-section">
          <div className="pref-label">
            <h3>5. Estimated Budget</h3>
            <span>Required</span>
          </div>
          <div className="option-grid-4">
            {BUDGET_TIERS.map((tier) => {
              const selected = preferences.budget === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  className={`choice-card ${selected ? 'selected' : ''}`}
                  onClick={() => updateField('budget', tier.id)}
                  aria-pressed={selected}
                >
                  <strong>{tier.label}</strong>
                  <span style={{ color: 'var(--sage-deep)', fontWeight: 600 }}>{tier.range}</span>
                  <span>{tier.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Room Dimensions */}
        <div className="pref-section" style={{ marginBottom: 0 }}>
          <div className="pref-label">
            <h3>6. Optional Room Dimensions</h3>
            <span>Leave blank if you don&apos;t have exact measurements</span>
          </div>
          <div className="dimensions-row">
            <div className="field-group">
              <label htmlFor="dim-length">Length</label>
              <input
                id="dim-length"
                type="number"
                min="1"
                step="0.1"
                className="text-input"
                placeholder="e.g., 14"
                value={preferences.dimensions.length}
                onChange={(e) => updateDimension('length', e.target.value)}
              />
            </div>
            <div className="field-group">
              <label htmlFor="dim-width">Width</label>
              <input
                id="dim-width"
                type="number"
                min="1"
                step="0.1"
                className="text-input"
                placeholder="e.g., 11"
                value={preferences.dimensions.width}
                onChange={(e) => updateDimension('width', e.target.value)}
              />
            </div>
            <div className="field-group">
              <label htmlFor="dim-height">Ceiling Height</label>
              <input
                id="dim-height"
                type="number"
                min="1"
                step="0.1"
                className="text-input"
                placeholder="e.g., 9"
                value={preferences.dimensions.height}
                onChange={(e) => updateDimension('height', e.target.value)}
              />
            </div>
            <div className="field-group">
              <label htmlFor="dim-unit">Unit</label>
              <select
                id="dim-unit"
                className="select-input"
                value={preferences.dimensions.unit}
                onChange={(e) => updateDimension('unit', e.target.value)}
              >
                <option value="ft">Feet (ft)</option>
                <option value="m">Meters (m)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card-actions-footer">
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            <ArrowLeftIcon />
            Back to Upload
          </button>
          <button type="submit" className="btn btn-primary">
            Analyze Room Photo
            <ArrowRightIcon />
          </button>
        </div>
      </form>
    </section>
  );
}
