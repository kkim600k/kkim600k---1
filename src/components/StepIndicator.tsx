import React from 'react';
import { CheckCircle2, Briefcase, Clock, FileEdit, Building2, Sparkles } from 'lucide-react';
import { StepNumber } from '../types';

interface StepIndicatorProps {
  currentStep: StepNumber | 'review' | 'complete';
  onStepClick?: (step: StepNumber) => void;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, onStepClick }) => {
  const steps = [
    { num: 1, label: '지원 직무', icon: Briefcase, required: true },
    { num: 2, label: '경력단절 & 활동', icon: Clock, required: true },
    { num: 3, label: '자소서 초안', icon: FileEdit, required: true },
    { num: 4, label: '타겟 기업', icon: Building2, required: false },
    { num: 5, label: '첨삭 리포트', icon: Sparkles, required: true },
  ];

  const getCurrentIndex = () => {
    if (currentStep === 'complete') return 5;
    if (currentStep === 'review') return 4;
    return (currentStep as number);
  };

  const activeIdx = getCurrentIndex();

  return (
    <div className="w-full bg-[#f8f5f0] border-b border-[#e5e0d8] py-3 px-4 shadow-2xs">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {steps.map((step) => {
          const isPassed = activeIdx > step.num;
          const isCurrent = activeIdx === step.num;
          const Icon = step.icon;

          return (
            <div key={step.num} className="flex-1 flex items-center">
              <div
                onClick={() => {
                  if (isPassed && onStepClick && step.num <= 4) {
                    onStepClick(step.num as StepNumber);
                  }
                }}
                className={`flex items-center gap-1.5 sm:gap-2 transition-all ${
                  isPassed ? 'cursor-pointer text-[#5d6d5a]' : isCurrent ? 'text-[#333] font-semibold' : 'text-[#8c7b6d]/60'
                }`}
              >
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isPassed
                      ? 'bg-[#5d6d5a] text-white shadow-2xs'
                      : isCurrent
                      ? 'bg-white text-[#5d6d5a] border-2 border-[#5d6d5a] ring-2 ring-[#5d6d5a]/20'
                      : 'bg-[#e5e0d8] text-[#8c7b6d] border border-[#d8d3ca]'
                  }`}
                >
                  {isPassed ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
                </div>

                <div className="hidden md:flex flex-col">
                  <span className="text-xs leading-none font-medium flex items-center gap-1">
                    {step.label}
                    {step.required ? (
                      <span className="text-[#8c7b6d] font-bold">*</span>
                    ) : (
                      <span className="text-[10px] text-[#8c7b6d]/70 font-normal">(선택)</span>
                    )}
                  </span>
                </div>
              </div>

              {step.num < 5 && (
                <div
                  className={`flex-1 h-0.5 mx-1.5 sm:mx-3 transition-colors ${
                    isPassed ? 'bg-[#5d6d5a]' : 'bg-[#e5e0d8]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
