import React from 'react';
import { Award, RefreshCw, FileText, Sparkles, BookOpen } from 'lucide-react';

interface HeaderProps {
  onOpenPresets: () => void;
  onReset: () => void;
  hasReport: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPresets, onReset, hasReport }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#e5e0d8] shadow-2xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand logo & identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#5d6d5a] text-white flex items-center justify-center shadow-xs">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-[#2a2a2a] text-base sm:text-lg leading-tight">
                새일센터 <span className="text-[#5d6d5a]">AI 자소서 컨설팅</span>
              </h1>
              <span className="hidden sm:inline-block px-2.5 py-0.5 text-xs font-semibold text-[#5d6d5a] bg-[#f8f5f0] border border-[#5d6d5a]/30 rounded-full">
                20년 경력 수석 에디터
              </span>
            </div>
            <p className="text-xs text-[#8c7b6d]">
              여성새로일하기센터 · 경력단절 맞춤형 전문가 첨삭 리포트
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPresets}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#5d6d5a] bg-[#f8f5f0] hover:bg-[#ede9e3] border border-[#5d6d5a] rounded-full transition-colors cursor-pointer"
            title="실제 예시 불러오기"
          >
            <BookOpen className="w-4 h-4 text-[#5d6d5a]" />
            <span className="hidden xs:inline">추천 예시 불러오기</span>
            <span className="xs:hidden">예시</span>
          </button>

          {hasReport && (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#666] hover:text-[#2a2a2a] bg-[#f8f5f0] hover:bg-[#e5e0d8] border border-[#e5e0d8] rounded-full transition-colors cursor-pointer"
              title="새 컨설팅 시작하기"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">새로 작성</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
