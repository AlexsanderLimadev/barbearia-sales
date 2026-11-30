import React from 'react';
import { Check, Scissors, Calendar, UserCheck } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number; // 1, 2, 3
  onStepClick?: (step: number) => void;
  canNavigateToStep?: (step: number) => boolean;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  onStepClick,
  canNavigateToStep = () => true,
}) => {
  const steps = [
    { number: 1, label: 'Serviço', icon: Scissors },
    { number: 2, label: 'Data & Hora', icon: Calendar },
    { number: 3, label: 'Identificação', icon: UserCheck },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto px-4 mb-8">
      <div className="flex items-center justify-between relative">
        {/* Connecting Line */}
        <div className="absolute top-5 left-8 right-8 h-0.5 bg-zinc-800 -z-0" />
        <div
          className="absolute top-5 left-8 h-0.5 bg-gradient-to-r from-gold-500 to-gold-400 transition-all duration-500 -z-0"
          style={{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
          }}
        />

        {steps.map((step) => {
          const isDone = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const isAllowed = canNavigateToStep(step.number);
          const Icon = step.icon;

          return (
            <button
              key={step.number}
              type="button"
              disabled={!isAllowed}
              onClick={() => onStepClick && isAllowed && onStepClick(step.number)}
              className={`relative z-10 flex flex-col items-center group focus:outline-none ${
                !isAllowed ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
              }`}
            >
              <div
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  isDone
                    ? 'bg-gold-500 text-black shadow-gold-sm'
                    : isCurrent
                    ? 'bg-[#18181D] text-gold-400 border-2 border-gold-500 shadow-gold-glow'
                    : 'bg-[#121215] text-zinc-500 border border-zinc-800'
                }`}
              >
                {isDone ? (
                  <Check className="w-5 h-5 text-black stroke-[3]" />
                ) : (
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </div>
              <span
                className={`mt-2 text-xs font-semibold tracking-wide transition-colors ${
                  isCurrent
                    ? 'text-gold-400'
                    : isDone
                    ? 'text-zinc-200'
                    : 'text-zinc-500'
                }`}
              >
                {step.number}. {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
