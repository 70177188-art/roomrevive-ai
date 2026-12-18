import React from 'react';
import { CheckIcon } from './Icons';

const STUDIO_STEPS = [
  { id: 1, title: 'Room Upload', subtitle: 'JPG, PNG or WEBP' },
  { id: 2, title: 'Preferences', subtitle: 'Style, palette & budget' },
  { id: 3, title: 'Room Analysis', subtitle: 'Photo specs & simulated notes' },
  { id: 4, title: 'Design Results', subtitle: 'Illustrative comparison' },
];

export function StudioStepper({ currentStep, maxReachableStep, onStepClick }) {
  return (
    <div className="stepper" role="navigation" aria-label="Design studio steps">
      {STUDIO_STEPS.map((step) => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        const canClick = step.id <= maxReachableStep;

        return (
          <button
            key={step.id}
            type="button"
            disabled={!canClick}
            onClick={() => canClick && onStepClick(step.id)}
            className={`stepper-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
            aria-current={isActive ? 'step' : undefined}
          >
            <span className="stepper-circle">
              {isCompleted ? <CheckIcon size={14} /> : step.id}
            </span>
            <span className="stepper-text">
              <strong>{step.title}</strong>
              <span>{step.subtitle}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
