import React, { useState } from 'react';
import { Header } from './components/Header';
import { StepIndicator } from './components/StepIndicator';
import { ChatConsultant } from './components/ChatConsultant';
import { ReportView } from './components/ReportView';
import { PresetModal } from './components/PresetModal';
import { StepNumber, ConsultInput, ChatMessage, ReportResult, PresetSample } from './types';
import { SAMPLE_PRESETS } from './data/presets';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-init-1',
    sender: 'consultant',
    text: '안녕하세요, 새일센터 취업 컨설턴트입니다. 냉철하지만 도움이 되는 첨삭을 위해 먼저 여쭤보겠습니다. 지원하고자 하는 구체적인 직무명을 알려주세요. (예: 사무행정, 요양보호, IT 기초사무, 영업관리 등)',
    timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    step: 1,
  },
];

export default function App() {
  const [currentStep, setCurrentStep] = useState<StepNumber | 'review' | 'complete'>(1);
  const [inputs, setInputs] = useState<ConsultInput>({
    jobTitle: '',
    breakPeriodAndActivities: '',
    resumeDraft: '',
    targetCompany: '',
  });
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [isLoadingReaction, setIsLoadingReaction] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [report, setReport] = useState<ReportResult | null>(null);
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);

  const getCurrentTime = () =>
    new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

  // Generate consultant reaction via server API
  const fetchReaction = async (step: number, value: string, previousInputs: ConsultInput) => {
    try {
      const res = await fetch('/api/consult/reaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step, value, previousInputs }),
      });
      const data = await res.json();
      return data.reaction || '좋은 정보 감사드립니다.';
    } catch {
      return '좋은 답변 감사드립니다. 다음 단계로 진행하겠습니다.';
    }
  };

  // Generate full 5-step report via server API
  const generateReport = async (finalInputs: ConsultInput) => {
    setIsGeneratingReport(true);
    setCurrentStep('review');

    try {
      const res = await fetch('/api/consult/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalInputs),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || '리포트 생성 실패');
      }

      const reportData: ReportResult = await res.json();
      setReport(reportData);
      setCurrentStep('complete');
    } catch (error: any) {
      console.error('Report error:', error);
      alert(error.message || '리포트를 생성하는 도중 오류가 발생했습니다. 다시 시도해 주세요.');
      setCurrentStep(4);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // User submits a step answer
  const handleSendMessage = async (text: string, fileInfo?: { name: string; size: number }) => {
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: getCurrentTime(),
      fileAttachment: fileInfo,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoadingReaction(true);

    if (currentStep === 1) {
      const updatedInputs = { ...inputs, jobTitle: text };
      setInputs(updatedInputs);

      const reaction = await fetchReaction(1, text, updatedInputs);
      setIsLoadingReaction(false);

      const reactionMsg: ChatMessage = {
        id: `msg-reaction-1-${Date.now()}`,
        sender: 'consultant',
        text: reaction,
        timestamp: getCurrentTime(),
        isReaction: true,
      };

      const nextQuestionMsg: ChatMessage = {
        id: `msg-q-2-${Date.now()}`,
        sender: 'consultant',
        text: '감사합니다. 경력단절 기간이 얼마나 되시는지, 그리고 그 기간 동안 하셨던 주요 활동(육아, 돌봄, 자기계발, 직업훈련, 소규모 경제활동 등)이 있다면 알려주세요. 없으시면 \'없음\'이라고 답해주셔도 됩니다(경험리스트 파일이 있으면 업로드하셔도 됩니다).',
        timestamp: getCurrentTime(),
        step: 2,
      };

      setMessages((prev) => [...prev, reactionMsg, nextQuestionMsg]);
      setCurrentStep(2);
    } else if (currentStep === 2) {
      const updatedInputs = { ...inputs, breakPeriodAndActivities: text };
      setInputs(updatedInputs);

      const reaction = await fetchReaction(2, text, updatedInputs);
      setIsLoadingReaction(false);

      const reactionMsg: ChatMessage = {
        id: `msg-reaction-2-${Date.now()}`,
        sender: 'consultant',
        text: reaction,
        timestamp: getCurrentTime(),
        isReaction: true,
      };

      const nextQuestionMsg: ChatMessage = {
        id: `msg-q-3-${Date.now()}`,
        sender: 'consultant',
        text: '좋습니다. 이제 피드백을 받고 싶은 자기소개서 내용(전체 또는 특정 문항)을 붙여넣어 주세요.',
        timestamp: getCurrentTime(),
        step: 3,
      };

      setMessages((prev) => [...prev, reactionMsg, nextQuestionMsg]);
      setCurrentStep(3);
    } else if (currentStep === 3) {
      const updatedInputs = { ...inputs, resumeDraft: text };
      setInputs(updatedInputs);

      const reaction = await fetchReaction(3, text, updatedInputs);
      setIsLoadingReaction(false);

      const reactionMsg: ChatMessage = {
        id: `msg-reaction-3-${Date.now()}`,
        sender: 'consultant',
        text: reaction,
        timestamp: getCurrentTime(),
        isReaction: true,
      };

      const nextQuestionMsg: ChatMessage = {
        id: `msg-q-4-${Date.now()}`,
        sender: 'consultant',
        text: '마지막으로, 지원하시는 기업의 명칭이나 업종을 알려주시면 해당 기업 인재상에 맞춘 첨삭이 가능합니다. 없으시면 \'없음\'이라고 답해주셔도 됩니다.',
        timestamp: getCurrentTime(),
        step: 4,
      };

      setMessages((prev) => [...prev, reactionMsg, nextQuestionMsg]);
      setCurrentStep(4);
    } else if (currentStep === 4) {
      const updatedInputs = { ...inputs, targetCompany: text };
      setInputs(updatedInputs);
      setIsLoadingReaction(false);

      // Trigger full analysis immediately
      generateReport(updatedInputs);
    }
  };

  // User skips optional step (2 or 4)
  const handleSkipStep = () => {
    if (currentStep === 2) {
      handleSendMessage('특별한 작성 사항 없음 (없음)');
    } else if (currentStep === 4) {
      handleSendMessage('없음 (일반 중소/중견기업 타겟)');
    }
  };

  // Select Preset Sample
  const handleSelectPresetSample = (preset: PresetSample) => {
    const selectedInputs: ConsultInput = {
      jobTitle: preset.jobTitle,
      breakPeriodAndActivities: preset.breakPeriodAndActivities,
      resumeDraft: preset.resumeDraft,
      targetCompany: preset.targetCompany,
    };
    setInputs(selectedInputs);

    // Add preset flow messages to chat
    const presetMessages: ChatMessage[] = [
      INITIAL_MESSAGES[0],
      {
        id: 'msg-preset-user-1',
        sender: 'user',
        text: preset.jobTitle,
        timestamp: getCurrentTime(),
      },
      {
        id: 'msg-preset-q-2',
        sender: 'consultant',
        text: '감사합니다. 경력단절 기간이 얼마나 되시는지, 그리고 그 기간 동안 하셨던 주요 활동이 있다면 알려주세요.',
        timestamp: getCurrentTime(),
      },
      {
        id: 'msg-preset-user-2',
        sender: 'user',
        text: preset.breakPeriodAndActivities,
        timestamp: getCurrentTime(),
      },
      {
        id: 'msg-preset-q-3',
        sender: 'consultant',
        text: '좋습니다. 이제 피드백을 받고 싶은 자기소개서 내용(전체 또는 특정 문항)을 붙여넣어 주세요.',
        timestamp: getCurrentTime(),
      },
      {
        id: 'msg-preset-user-3',
        sender: 'user',
        text: preset.resumeDraft,
        timestamp: getCurrentTime(),
      },
      {
        id: 'msg-preset-q-4',
        sender: 'consultant',
        text: '마지막으로, 지원하시는 기업의 명칭이나 업종을 알려주세요.',
        timestamp: getCurrentTime(),
      },
      {
        id: 'msg-preset-user-4',
        sender: 'user',
        text: preset.targetCompany,
        timestamp: getCurrentTime(),
      },
    ];

    setMessages(presetMessages);
    generateReport(selectedInputs);
  };

  const handleSelectPresetById = (presetId: string) => {
    const preset = SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      handleSelectPresetSample(preset);
    }
  };

  const handleGoToStep = (stepNum: StepNumber) => {
    setCurrentStep(stepNum);
  };

  const handleReset = () => {
    setCurrentStep(1);
    setInputs({
      jobTitle: '',
      breakPeriodAndActivities: '',
      resumeDraft: '',
      targetCompany: '',
    });
    setMessages(INITIAL_MESSAGES);
    setReport(null);
  };

  return (
    <div className="min-h-screen bg-[#fcfaf7] flex flex-col font-sans text-[#333]">
      {/* Header */}
      <Header
        onOpenPresets={() => setIsPresetModalOpen(true)}
        onReset={handleReset}
        hasReport={!!report}
      />

      {/* Sequential Stepper Progress Bar */}
      <StepIndicator currentStep={currentStep} onStepClick={handleGoToStep} />

      {/* Main Content View */}
      <main className="flex-1 w-full max-w-6xl mx-auto py-2">
        {currentStep === 'complete' && report ? (
          <ReportView
            report={report}
            inputs={inputs}
            onRegenerate={() => generateReport(inputs)}
            onReset={handleReset}
          />
        ) : (
          <ChatConsultant
            currentStep={currentStep as StepNumber}
            inputs={inputs}
            messages={messages}
            isLoadingReaction={isLoadingReaction}
            isGeneratingReport={isGeneratingReport}
            onSendMessage={handleSendMessage}
            onSkipStep={handleSkipStep}
            onSelectPreset={handleSelectPresetById}
            onGoToStep={handleGoToStep}
          />
        )}
      </main>

      {/* Preset Modal Drawer */}
      <PresetModal
        isOpen={isPresetModalOpen}
        onClose={() => setIsPresetModalOpen(false)}
        onSelectPreset={handleSelectPresetSample}
      />
    </div>
  );
}
