export type StepNumber = 1 | 2 | 3 | 4;

export interface ConsultInput {
  jobTitle: string; // 1단계 (필수)
  breakPeriodAndActivities: string; // 2단계 (필수)
  resumeDraft: string; // 3단계 (필수)
  targetCompany: string; // 4단계 (선택)
}

export interface ChatMessage {
  id: string;
  sender: 'consultant' | 'user';
  text: string;
  timestamp: string;
  step?: StepNumber;
  isReaction?: boolean;
  fileAttachment?: {
    name: string;
    size: number;
  };
}

export interface WeaknessItem {
  title: string;
  reasonAndAnalysis: string;
}

export interface CPRItem {
  worstSentence: string;
  bestSentence: string;
  keyPoints: string;
}

export interface ReportResult {
  overallEvaluation: {
    grade: 'A' | 'B' | 'C';
    summary: string;
    firstImpression: string;
  };
  topWeaknesses: WeaknessItem[];
  careerBreakBridge: {
    gapActivities: string;
    bridgeProposal: string;
    transferrableCompetency: string;
  };
  sentenceCPR: CPRItem[];
  secretTips: {
    mainTip: string;
    saeilProgramPoints: string[];
  };
}

export interface PresetSample {
  id: string;
  title: string;
  tag: string;
  jobTitle: string;
  breakPeriodAndActivities: string;
  resumeDraft: string;
  targetCompany: string;
}
