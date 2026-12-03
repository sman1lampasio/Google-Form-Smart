import React from 'react';
import { Check } from 'lucide-react';

interface StepNavigationProps {
  currentStep: number;
  onSelectStep: (step: number) => void;
  canNavigateToStep2: boolean;
  canNavigateToStep3: boolean;
}

export const StepNavigation: React.FC<StepNavigationProps> = ({
  currentStep,
  onSelectStep,
  canNavigateToStep2,
  canNavigateToStep3,
}) => {
  const steps = [
    { number: 1, label: 'UPLOAD WORD', allowed: true },
    { number: 2, label: 'EDIT & KUNCI', allowed: canNavigateToStep2 },
    { number: 3, label: 'SALIN SCRIPT', allowed: canNavigateToStep3 },
  ];

  return (
    <div className="w-full max-w-xl mx-auto my-7 px-4">
      <div className="relative flex items-center justify-between">
        {/* Connecting Line Background */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-200 -z-0 rounded-full" />

        {/* Connecting Active Line */}
        <div
          className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-blue-600 -z-0 rounded-full transition-all duration-300"
          style={{
            width: currentStep === 1 ? '0%' : currentStep === 2 ? '50%' : '100%',
          }}
        />

        {/* Steps */}
        {steps.map((step) => {
          const isActive = currentStep === step.number;
          const isCompleted = currentStep > step.number;
          const isClickable = step.allowed;

          return (
            <div
              key={step.number}
              onClick={() => isClickable && onSelectStep(step.number)}
              className={`flex flex-col items-center group relative z-10 ${
                isClickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
              }`}
            >
              {/* Step Circle */}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30 ring-4 ring-blue-100 scale-105'
                    : isCompleted
                    ? 'bg-blue-50 text-blue-700 border-2 border-blue-600'
                    : 'bg-white text-slate-500 border-2 border-slate-200 shadow-2xs'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4 text-blue-600 stroke-[3]" /> : step.number}
              </div>

              {/* Step Label */}
              <span
                className={`mt-2 text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-colors duration-200 ${
                  isActive
                    ? 'text-blue-600 font-extrabold'
                    : isCompleted
                    ? 'text-slate-800'
                    : 'text-slate-500'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
