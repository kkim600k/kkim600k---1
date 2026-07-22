import React, { useState } from 'react';
import {
  Award,
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Printer,
  Sparkles,
  RefreshCw,
  Lightbulb,
  Building2,
  Briefcase,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import { ReportResult, ConsultInput } from '../types';

interface ReportViewProps {
  report: ReportResult;
  inputs: ConsultInput;
  onRegenerate: () => void;
  onReset: () => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  report,
  inputs,
  onRegenerate,
  onReset,
}) => {
  const [copied, setCopied] = useState(false);

  const getGradeBadge = (grade: 'A' | 'B' | 'C') => {
    switch (grade) {
      case 'A':
        return {
          label: 'A 등급 (우수)',
          bg: 'bg-[#5d6d5a]',
          lightBg: 'bg-[#f8f5f0]',
          text: 'text-[#5d6d5a]',
          border: 'border-[#5d6d5a]/40',
          desc: '직무 역량과 경력 브릿지가 돋보이는 완성도 높은 자소서입니다.',
        };
      case 'B':
        return {
          label: 'B 등급 (보통)',
          bg: 'bg-[#8c7b6d]',
          lightBg: 'bg-[#f8f5f0]',
          text: 'text-[#8c7b6d]',
          border: 'border-[#8c7b6d]/40',
          desc: '의지는 분명하나 추상적 표현과 수치화 보완이 필요합니다.',
        };
      case 'C':
      default:
        return {
          label: 'C 등급 (보완 필요)',
          bg: 'bg-[#a3685a]',
          lightBg: 'bg-[#fdf8f6]',
          text: 'text-[#a3685a]',
          border: 'border-[#a3685a]/40',
          desc: '재취업 의지 중심에서 인사담당자 중심의 직무 역량 가시화로 전환이 시급합니다.',
        };
    }
  };

  const gradeInfo = getGradeBadge(report.overallEvaluation.grade);

  const handleCopyMarkdown = () => {
    const text = `
# 📋 새일센터 AI [전문가 첨삭 리포트]

지원 직무: ${inputs.jobTitle}
경력단절 및 주요 활동: ${inputs.breakPeriodAndActivities || '없음'}
타겟 기업: ${inputs.targetCompany || '일반 기업'}

---

## 1. 종합 평가
- **등급**: ${report.overallEvaluation.grade}
- **한 줄 평**: "${report.overallEvaluation.firstImpression}"
- **상세 평가**: ${report.overallEvaluation.summary}

## 2. ⚡ 치명적 약점 TOP 3
${report.topWeaknesses.map((w, i) => `${i + 1}. **${w.title}**: ${w.reasonAndAnalysis}`).join('\n')}

## 3. 🌉 경력단절 브릿지 전략
- **공백기 활동**: "${report.careerBreakBridge.gapActivities}"
- **[재구성 제안]**: "${report.careerBreakBridge.bridgeProposal}"
- **[연결 포인트]**: ${report.careerBreakBridge.transferrableCompetency}

## 4. ✍ 문장 심폐소생술 (Before & After)
${report.sentenceCPR
  .map(
    (cpr, i) => `
- **(${i + 1}) 워스트**: "${cpr.worstSentence}"
  **[수정 제안]**: "${cpr.bestSentence}"
  *(수정 포인트: ${cpr.keyPoints})*
`
  )
  .join('\n')}

## 5. 💡 인사담당자의 Secret Tip
${report.secretTips.mainTip}

[새일센터 연계 추천 소재]
${report.secretTips.saeilProgramPoints.map((pt) => `- ${pt}`).join('\n')}
`;

    navigator.clipboard.writeText(text.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 print:p-0 print:max-w-none">
      {/* Top Banner & Control Bar */}
      <div className="bg-[#5d6d5a] text-white rounded-2xl p-5 sm:p-6 shadow-sm print:hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[#4b5a48]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[11px] font-bold text-[#f8f5f0] bg-white/20 border border-white/30 rounded-full">
              새일센터 전문가 검수완료
            </span>
            <span className="text-xs text-[#e5e0d8]">수석 컨설턴트 20년 노하우</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white font-serif tracking-wide">
            [{inputs.jobTitle}] 분야 맞춤 첨삭 리포트
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#333] bg-white hover:bg-[#f8f5f0] rounded-xl transition-all shadow-2xs cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[#5d6d5a]" /> : <Copy className="w-4 h-4 text-[#666]" />}
            <span>{copied ? '복사 완료!' : '리포트 복사'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#4b5a48] hover:bg-[#3d4b3a] rounded-xl transition-all cursor-pointer"
            title="인쇄 또는 PDF 저장"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">인쇄 / PDF</span>
          </button>

          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white/90 hover:text-white bg-black/20 hover:bg-black/30 border border-white/20 rounded-xl transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">다시 작성</span>
          </button>
        </div>
      </div>

      {/* Main Report Document Card */}
      <div className="bg-white border border-[#e5e0d8] rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 shadow-sm space-y-8">
        {/* Formal Report Header */}
        <div className="pb-6 border-b border-[#e5e0d8] flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <span className="text-[#8c7b6d] text-xs uppercase tracking-widest font-bold block mb-1">
              Professional Editing Report
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#2a2a2a] font-bold tracking-tight">
              전문가 첨삭 리포트
            </h1>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-[10px] text-[#8c7b6d] tracking-widest uppercase font-semibold mb-0.5">
              ISSUED BY
            </div>
            <div className="font-serif text-lg italic text-[#5d6d5a] font-semibold">
              Senior Consultant Kim (새일센터 수석)
            </div>
          </div>
        </div>

        {/* Input Summary Capsule */}
        <div className="bg-[#f8f5f0] border border-[#e5e0d8] rounded-2xl p-4">
          <h3 className="text-xs font-bold text-[#8c7b6d] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Bookmark className="w-3.5 h-3.5 text-[#5d6d5a]" />
            분석 대상 자소서 정보
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2 p-2.5 bg-white border border-[#ede9e3] rounded-xl">
              <Briefcase className="w-4 h-4 text-[#5d6d5a] shrink-0" />
              <div>
                <span className="text-[#8c7b6d] block text-[10px]">지원 직무</span>
                <strong className="text-[#2a2a2a]">{inputs.jobTitle}</strong>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2.5 bg-white border border-[#ede9e3] rounded-xl">
              <Clock className="w-4 h-4 text-[#5d6d5a] shrink-0" />
              <div>
                <span className="text-[#8c7b6d] block text-[10px]">경력단절 & 활동</span>
                <strong className="text-[#2a2a2a] truncate block max-w-[180px]">
                  {inputs.breakPeriodAndActivities || '없음'}
                </strong>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2.5 bg-white border border-[#ede9e3] rounded-xl">
              <Building2 className="w-4 h-4 text-[#5d6d5a] shrink-0" />
              <div>
                <span className="text-[#8c7b6d] block text-[10px]">타겟 기업</span>
                <strong className="text-[#2a2a2a]">{inputs.targetCompany || '일반 기업'}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 1: 종합 평가 */}
        <section id="section-1" className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#e5e0d8]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#5d6d5a] text-white flex items-center justify-center font-bold text-sm shadow-2xs">
                1
              </div>
              <h3 className="text-lg font-serif font-bold text-[#2a2a2a]">종합 평가</h3>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-2xs ${gradeInfo.bg}`}>
              {gradeInfo.label}
            </div>
          </div>

          {/* First Impression Quote Box */}
          <div className={`p-5 rounded-2xl border ${gradeInfo.border} ${gradeInfo.lightBg} space-y-2`}>
            <div className="flex items-center gap-2">
              <Award className={`w-5 h-5 ${gradeInfo.text}`} />
              <span className="text-xs font-bold text-[#4a4a4a] uppercase tracking-wider">인사담당자의 첫인상 한 줄 평</span>
            </div>
            <blockquote className="text-base sm:text-lg font-serif font-bold text-[#2a2a2a] italic leading-snug">
              "{report.overallEvaluation.firstImpression}"
            </blockquote>
          </div>

          <p className="text-sm text-[#333] leading-relaxed bg-[#f8f5f0] p-4.5 rounded-2xl border border-[#ede9e3]">
            {report.overallEvaluation.summary}
          </p>
        </section>

        {/* SECTION 2: 치명적 약점 TOP 3 */}
        <section id="section-2" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e0d8]">
            <div className="w-8 h-8 rounded-xl bg-[#8c7b6d] text-white flex items-center justify-center font-bold text-sm shadow-2xs">
              2
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2a2a2a] flex items-center gap-2">
              <span>⚡ 치명적 약점 TOP 3</span>
              <span className="text-xs font-sans font-normal text-[#8c7b6d]">(경력단절 자체는 감점 요소가 아닙니다)</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {report.topWeaknesses.map((weakness, idx) => (
              <div
                key={idx}
                className="p-4.5 bg-[#f8f5f0] border border-[#ede9e3] rounded-2xl space-y-1.5 transition-all hover:border-[#8c7b6d]/40"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#8c7b6d] text-white font-black text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <h4 className="font-bold text-[#2a2a2a] text-sm">{weakness.title}</h4>
                </div>
                <p className="text-xs sm:text-sm text-[#4a4a4a] pl-8 leading-relaxed">
                  {weakness.reasonAndAnalysis}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: 경력단절 브릿지 전략 */}
        <section id="section-3" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e0d8]">
            <div className="w-8 h-8 rounded-xl bg-[#5d6d5a] text-white flex items-center justify-center font-bold text-sm shadow-2xs">
              3
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2a2a2a]">🌉 경력단절 브릿지 전략</h3>
          </div>

          <div className="bg-[#f8f5f0] border border-[#e5e0d8] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#8c7b6d] uppercase tracking-wider block">
                1) 공백기 실제 활동
              </span>
              <div className="p-3.5 bg-white border border-[#ede9e3] rounded-xl text-sm text-[#333] font-medium">
                "{report.careerBreakBridge.gapActivities}"
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#5d6d5a] uppercase tracking-wider block flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#5d6d5a]" />
                2) 당당하고 매끄러운 [재구성 제안]
              </span>
              <div className="p-4 sm:p-5 bg-[#5d6d5a] text-white rounded-xl text-sm sm:text-base font-serif font-semibold leading-relaxed shadow-xs">
                "{report.careerBreakBridge.bridgeProposal}"
              </div>
            </div>

            <div className="p-3.5 bg-white border border-[#ede9e3] rounded-xl flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#5d6d5a] shrink-0 mt-0.5" />
              <div>
                <strong className="text-xs font-bold text-[#2a2a2a] block">직무 역량 전환 연결 포인트</strong>
                <p className="text-xs text-[#4a4a4a] leading-relaxed mt-0.5">
                  {report.careerBreakBridge.transferrableCompetency}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: 문장 심폐소생술 (Before & After) */}
        <section id="section-4" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e0d8]">
            <div className="w-8 h-8 rounded-xl bg-[#5d6d5a] text-white flex items-center justify-center font-bold text-sm shadow-2xs">
              4
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2a2a2a]">✍ 문장 심폐소생술 (Before & After)</h3>
          </div>

          <div className="space-y-4">
            {report.sentenceCPR.map((cpr, idx) => (
              <div key={idx} className="border border-[#e5e0d8] rounded-2xl overflow-hidden shadow-2xs">
                {/* Worst Header */}
                <div className="p-3.5 bg-[#f8f5f0] border-b border-[#e5e0d8] flex items-start gap-2">
                  <span className="px-2.5 py-0.5 text-[11px] font-bold text-[#8c7b6d] bg-white border border-[#e5e0d8] rounded-md shrink-0">
                    ({idx + 1}) WORST
                  </span>
                  <p className="text-xs sm:text-sm text-[#4a4a4a] font-medium italic">
                    "{cpr.worstSentence}"
                  </p>
                </div>

                {/* Best Body */}
                <div className="p-4 sm:p-5 bg-white space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[11px] font-bold text-white bg-[#5d6d5a] rounded-md shrink-0">
                      BEST 수정 제안
                    </span>
                    <span className="text-xs text-[#5d6d5a] font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5d6d5a]" />
                      수치화 및 비즈니스 키워드 반영
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-[#2a2a2a] font-serif font-bold leading-relaxed bg-[#f8f5f0] p-4 rounded-xl border border-[#ede9e3]">
                    "{cpr.bestSentence}"
                  </p>

                  <div className="text-xs text-[#4a4a4a] font-medium pt-1 flex items-center gap-1.5">
                    <span className="font-bold text-[#5d6d5a]">📌 수정 포인트:</span>
                    <span>{cpr.keyPoints}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 5: 인사담당자의 Secret Tip */}
        <section id="section-5" className="space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e0d8]">
            <div className="w-8 h-8 rounded-xl bg-[#8c7b6d] text-white flex items-center justify-center font-bold text-sm shadow-2xs">
              5
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2a2a2a]">💡 인사담당자의 Secret Tip</h3>
          </div>

          <div className="bg-[#f8f5f0] border border-[#e5e0d8] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-6 h-6 text-[#8c7b6d] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold text-[#2a2a2a] text-sm sm:text-base">
                  컨설턴트의 핵심 어드바이스
                </h4>
                <p className="text-xs sm:text-sm text-[#4a4a4a] leading-relaxed">
                  {report.secretTips.mainTip}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#e5e0d8]">
              <h5 className="text-xs font-bold text-[#5d6d5a] mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#5d6d5a]" />
                새일센터 프로그램을 통한 자소서 차별화 어필 포인트:
              </h5>
              <ul className="space-y-2">
                {report.secretTips.saeilProgramPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#333] bg-white p-3 rounded-xl border border-[#ede9e3]">
                    <span className="w-4 h-4 rounded-full bg-[#5d6d5a] text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      ✓
                    </span>
                    <span className="leading-normal font-medium">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Report Signature & Footer */}
        <div className="pt-6 border-t border-[#e5e0d8] flex flex-col sm:flex-row justify-between items-center text-xs text-[#8c7b6d] gap-2 italic">
          <span>* 모든 피드백은 STAR(Situation, Task, Action, Result) 및 새일센터 20년 첨삭 가이드북에 기반합니다.</span>
          <span className="font-serif font-bold text-[#5d6d5a] not-italic">Senior Consultant Kim</span>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="text-center py-4 text-xs text-[#8c7b6d] border-t border-[#e5e0d8] print:hidden">
        본 첨삭 리포트는 여성새로일하기센터(새일센터)의 20년 첨삭 컨설팅 노하우 및 대기업/중소기업 인사담당자의 평가 기준을 학습한 AI에 의해 생성되었습니다.
      </div>
    </div>
  );
};
