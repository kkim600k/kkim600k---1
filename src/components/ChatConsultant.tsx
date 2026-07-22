import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Upload,
  Bot,
  User,
  Sparkles,
  ArrowRight,
  FileText,
  AlertCircle,
  CornerDownLeft,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { StepNumber, ConsultInput, ChatMessage } from '../types';
import { SAMPLE_PRESETS } from '../data/presets';

interface ChatConsultantProps {
  currentStep: StepNumber;
  inputs: ConsultInput;
  messages: ChatMessage[];
  isLoadingReaction: boolean;
  isGeneratingReport: boolean;
  onSendMessage: (text: string, fileInfo?: { name: string; size: number }) => void;
  onSkipStep: () => void;
  onSelectPreset: (presetId: string) => void;
  onGoToStep: (step: StepNumber) => void;
}

export const ChatConsultant: React.FC<ChatConsultantProps> = ({
  currentStep,
  inputs,
  messages,
  isLoadingReaction,
  isGeneratingReport,
  onSendMessage,
  onSkipStep,
  onSelectPreset,
  onGoToStep,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string; content: string; size: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoadingReaction, isGeneratingReport]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setSelectedFile({
        name: file.name,
        content: content,
        size: file.size,
      });

      // Automatically append uploaded file content to textarea
      if (content) {
        setInputText((prev) => (prev ? `${prev}\n\n[첨부 파일: ${file.name}]\n${content}` : content));
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    const textToSend = inputText.trim();
    const fileInfo = selectedFile ? { name: selectedFile.name, size: selectedFile.size } : undefined;

    setInputText('');
    setSelectedFile(null);
    onSendMessage(textToSend, fileInfo);
  };

  const getPlaceholder = () => {
    switch (currentStep) {
      case 1:
        return '예: 사무행정, 회계보조, 요양보호사, IT 데이터 관리 등 직무명을 입력하세요.';
      case 2:
        return '예: 5년 (자녀 양육), 이 기간 중 컴퓨터활용능력 2급 취득 및 새일센터 교육 수료...';
      case 3:
        return '작성하신 자기소개서 초안을 복사하여 붙여넣어 주세요.';
      case 4:
        return '예: (주)한국사무 / 중소기업 경영지원팀 또는 없으시면 아래 [없음/패스] 버튼 클릭';
      default:
        return '답변을 입력하세요...';
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-4xl mx-auto px-2 sm:px-4 py-3">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 sm:pr-2 pb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs ${
                msg.sender === 'consultant'
                  ? 'bg-[#5d6d5a] shadow-2xs ring-2 ring-[#e5e0d8]'
                  : 'bg-[#8c7b6d]'
              }`}
            >
              {msg.sender === 'consultant' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[88%] sm:max-w-[80%] space-y-1`}>
              <div className="flex items-center gap-2 px-1">
                <span className="text-xs font-semibold text-[#4a4a4a]">
                  {msg.sender === 'consultant' ? '새일센터 수석 컨설턴트' : '나'}
                </span>
                <span className="text-[10px] text-[#8c7b6d]">{msg.timestamp}</span>
              </div>

              <div
                className={`p-3.5 sm:p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.sender === 'consultant'
                    ? msg.isReaction
                      ? 'bg-[#f8f5f0] text-[#2a2a2a] border border-[#e5e0d8] rounded-tl-xs shadow-2xs font-medium'
                      : 'bg-white text-[#333] border border-[#ede9e3] rounded-tl-xs shadow-2xs'
                    : 'bg-[#5d6d5a] text-white rounded-tr-xs shadow-2xs font-normal'
                }`}
              >
                {msg.text}

                {/* File badge if user uploaded file */}
                {msg.fileAttachment && (
                  <div className="mt-2.5 pt-2 border-t border-white/20 flex items-center gap-2 text-xs text-[#f8f5f0] bg-black/10 px-2.5 py-1.5 rounded-lg">
                    <FileText className="w-4 h-4 text-white shrink-0" />
                    <span className="truncate">{msg.fileAttachment.name}</span>
                    <span className="text-[10px] opacity-80 shrink-0">
                      ({Math.round(msg.fileAttachment.size / 1024)} KB)
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Loading Indicator for reaction */}
        {isLoadingReaction && (
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-[#5d6d5a] text-white flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div className="bg-white border border-[#e5e0d8] p-3.5 rounded-2xl rounded-tl-xs shadow-2xs flex items-center gap-2.5 text-xs text-[#5d6d5a] font-medium">
              <Sparkles className="w-4 h-4 animate-spin text-[#5d6d5a]" />
              <span>컨설턴트가 답변을 분석하고 있습니다...</span>
            </div>
          </div>
        )}

        {/* Loading Indicator for generating full report */}
        {isGeneratingReport && (
          <div className="p-6 bg-gradient-to-r from-[#f8f5f0] via-[#fcfaf7] to-[#f8f5f0] border border-[#e5e0d8] rounded-2xl shadow-2xs text-center space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#5d6d5a] text-white shadow-md animate-bounce">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#2a2a2a]">
              [전문가 첨삭 리포트]를 작성하고 있습니다
            </h3>
            <p className="text-xs text-[#8c7b6d] max-w-md mx-auto leading-relaxed">
              경력단절 기간을 당당한 직무 강점으로 재구성하고, STAR 기법 및 Before & After 문장 심폐소생술을 적용 중입니다...
            </p>
            <div className="w-48 mx-auto h-1.5 bg-[#e5e0d8] rounded-full overflow-hidden">
              <div className="h-full bg-[#5d6d5a] rounded-full animate-pulse w-3/4" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset Quick Loader Banner if on step 1 */}
      {currentStep === 1 && messages.length <= 1 && (
        <div className="mb-3 p-3 bg-[#f8f5f0] border border-[#e5e0d8] rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#5d6d5a]">
              <BookOpen className="w-4 h-4 text-[#5d6d5a]" />
              <span>빠른 테스트를 원하시나요? 실제 예시 불러오기</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => onSelectPreset(preset.id)}
                className="text-left p-2.5 bg-white hover:bg-[#f0ebe3] border border-[#e5e0d8] hover:border-[#5d6d5a]/40 rounded-lg transition-all text-xs group cursor-pointer shadow-2xs"
              >
                <div className="font-semibold text-[#2a2a2a] group-hover:text-[#5d6d5a] flex items-center justify-between">
                  <span>{preset.title}</span>
                  <ArrowRight className="w-3 h-3 text-[#8c7b6d] group-hover:text-[#5d6d5a] transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="text-[11px] text-[#8c7b6d] truncate mt-0.5">{preset.jobTitle}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Summary of current inputs collected */}
      {currentStep > 1 && (
        <div className="mb-2 p-2.5 bg-[#f8f5f0] border border-[#e5e0d8] rounded-xl flex items-center justify-between text-xs text-[#4a4a4a] overflow-x-auto gap-3">
          <div className="flex items-center gap-3 shrink-0">
            {inputs.jobTitle && (
              <span className="flex items-center gap-1 font-medium text-[#2a2a2a]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#5d6d5a]" />
                직무: <strong className="text-[#5d6d5a]">{inputs.jobTitle}</strong>
              </span>
            )}
            {inputs.breakPeriodAndActivities && (
              <span className="hidden sm:flex items-center gap-1 font-medium text-[#2a2a2a] truncate max-w-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#5d6d5a] shrink-0" />
                경력단절: <span className="truncate">{inputs.breakPeriodAndActivities}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[11px] text-[#8c7b6d]">수정하고 싶다면:</span>
            {inputs.jobTitle && (
              <button
                onClick={() => onGoToStep(1)}
                className="text-[11px] text-[#5d6d5a] hover:underline font-medium cursor-pointer"
              >
                직무 수정
              </button>
            )}
            {inputs.breakPeriodAndActivities && (
              <button
                onClick={() => onGoToStep(2)}
                className="text-[11px] text-[#5d6d5a] hover:underline font-medium cursor-pointer ml-1"
              >
                경력단절 수정
              </button>
            )}
          </div>
        </div>
      )}

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="relative bg-white border border-[#e5e0d8] rounded-2xl shadow-xs focus-within:border-[#5d6d5a] focus-within:ring-2 focus-within:ring-[#5d6d5a]/20 transition-all">
        {/* Selected File Preview Badge */}
        {selectedFile && (
          <div className="px-3 py-1.5 bg-[#f8f5f0] border-b border-[#e5e0d8] flex items-center justify-between text-xs text-[#5d6d5a] rounded-t-2xl">
            <div className="flex items-center gap-1.5 truncate">
              <FileText className="w-4 h-4 text-[#5d6d5a] shrink-0" />
              <span className="font-semibold truncate">{selectedFile.name}</span>
              <span className="text-[10px] text-[#8c7b6d]">
                ({Math.round(selectedFile.size / 1024)} KB 첨부됨)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              className="text-[#8c7b6d] hover:text-[#2a2a2a] text-xs font-bold px-1.5 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        <textarea
          rows={currentStep === 3 ? 4 : 2}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={getPlaceholder()}
          disabled={isLoadingReaction || isGeneratingReport}
          className="w-full p-3.5 sm:p-4 text-sm text-[#2a2a2a] bg-transparent resize-none focus:outline-none disabled:opacity-50 placeholder-[#8c7b6d]/60"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && currentStep !== 3) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />

        {/* Toolbar Controls */}
        <div className="flex items-center justify-between p-2.5 border-t border-[#f3f1ed] bg-[#f8f5f0]/60 rounded-b-2xl">
          <div className="flex items-center gap-2">
            {/* File Upload Trigger for Step 2 or 3 */}
            {(currentStep === 2 || currentStep === 3) && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.doc,.docx"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#4a4a4a] hover:text-[#5d6d5a] hover:bg-[#ede9e3] border border-[#e5e0d8] rounded-lg transition-colors cursor-pointer"
                  title="경험 리스트 / 자소서 파일 업로드 (.txt, .md 등)"
                >
                  <Upload className="w-3.5 h-3.5 text-[#5d6d5a]" />
                  <span className="hidden sm:inline">파일 업로드</span>
                </button>
              </>
            )}

            {/* Quick Skip button for step 2 (optional answer '없음') or step 4 (optional) */}
            {(currentStep === 2 || currentStep === 4) && (
              <button
                type="button"
                onClick={onSkipStep}
                className="px-2.5 py-1.5 text-xs font-medium text-[#666] hover:text-[#2a2a2a] bg-white hover:bg-[#ede9e3] border border-[#e5e0d8] rounded-lg transition-colors cursor-pointer"
              >
                없음 / 패스
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#8c7b6d] hidden sm:inline">
              {currentStep === 3 ? 'Shift + Enter 줄바꿈' : 'Enter 제출'}
            </span>
            <button
              type="submit"
              disabled={(!inputText.trim() && !selectedFile) || isLoadingReaction || isGeneratingReport}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#5d6d5a] hover:bg-[#4b5a48] text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>{currentStep === 4 ? '첨삭 분석 시작' : '다음'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
