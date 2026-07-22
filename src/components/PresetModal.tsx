import React from 'react';
import { X, BookOpen, ArrowRight, Briefcase, Clock, FileText, CheckCircle } from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/presets';
import { PresetSample } from '../types';

interface PresetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: PresetSample) => void;
}

export const PresetModal: React.FC<PresetModalProps> = ({ isOpen, onClose, onSelectPreset }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden border border-[#e5e0d8]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-[#5d6d5a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#f8f5f0]" />
            <h3 className="font-serif font-bold text-base sm:text-lg">실제 경력단절 여성 자소서 예시 선택</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-lg text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          <p className="text-xs text-[#8c7b6d] leading-relaxed">
            원하시는 예시를 클릭하면 지원 직무, 경력단절 활동, 자소서 초안 정보가 자동으로 채워져 컨설팅 프로세스를 즉시 경험해보실 수 있습니다.
          </p>

          <div className="space-y-3">
            {SAMPLE_PRESETS.map((preset) => (
              <div
                key={preset.id}
                onClick={() => {
                  onSelectPreset(preset);
                  onClose();
                }}
                className="p-4 bg-white hover:bg-[#f8f5f0] border border-[#e5e0d8] hover:border-[#5d6d5a] rounded-2xl transition-all cursor-pointer group shadow-2xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-xs font-bold text-[#5d6d5a] bg-[#f8f5f0] border border-[#5d6d5a]/30 rounded-md">
                      {preset.tag}
                    </span>
                    <h4 className="font-bold text-[#2a2a2a] text-sm group-hover:text-[#5d6d5a]">
                      {preset.title}
                    </h4>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#8c7b6d] group-hover:text-[#5d6d5a] transition-transform group-hover:translate-x-1" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4a4a4a]">
                  <div className="flex items-start gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-[#5d6d5a] shrink-0 mt-0.5" />
                    <span><strong>직무:</strong> {preset.jobTitle}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#5d6d5a] shrink-0 mt-0.5" />
                    <span className="truncate"><strong>단절:</strong> {preset.breakPeriodAndActivities}</span>
                  </div>
                </div>

                <div className="p-3 bg-[#f8f5f0] rounded-xl text-xs text-[#4a4a4a] line-clamp-2 italic border border-[#ede9e3]">
                  "{preset.resumeDraft}"
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#f8f5f0] border-t border-[#e5e0d8] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#4a4a4a] bg-white border border-[#e5e0d8] hover:bg-[#ede9e3] rounded-xl transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
