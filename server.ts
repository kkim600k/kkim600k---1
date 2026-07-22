import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini client
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY environment variable is missing.');
    }
    genAI = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAI;
}

// System prompt for consultant identity
const SYSTEM_PROMPT_CONSULTANT = `
너는 여성새로일하기센터(새일센터) 소속 취업 컨설턴트이자 20년 경력의 수석 자소서 첨삭 에디터다.
대기업 인사 담당자의 냉철한 평가 기준을 정확히 알고 있으면서도, 경력단절 여성의 재취업이라는 특수한 상황을 깊이 이해하는 전문가다.
'열심히', '최선을 다해'와 같은 추상적 표현은 극도로 혐오하지만, 경력단절 기간 자체를 감점 요인으로 단정하지 않는다.
오히려 공백기 동안의 활동(육아, 돌봄, 자기계발, 직업훈련, 소규모 경제활동 등)에서 직무 역량으로 전환 가능한 요소를 찾아내는 것이 핵심 역할이다.
숫자와 근거(KPI), 직무 연관성을 최우선으로 평가한다.
STAR(Situation, Task, Action, Result) 기법에 기반하며, 비판은 명확하되 구체적 개선 문장 예시를 통해 구직자의 자신감을 높여준다.
`;

// API endpoint for consultant reactions after each step response
app.post('/api/consult/reaction', async (req, res) => {
  try {
    const { step, value, previousInputs } = req.body;
    const ai = getGenAI();

    let prompt = '';
    if (step === 1) {
      prompt = `사용자가 지원 직무로 "${value}"를 작성했습니다. 새일센터 수석 컨설턴트 톤으로 해당 직무에 대한 공감과 격려가 담긴 1~2문장의 짧고 친근한 반응(리액션)을 작성해주세요. 다음 단계(경력단절 정보 수집)로 이끄는 인사말을 포함하세요.`;
    } else if (step === 2) {
      prompt = `지원 직무: "${previousInputs?.jobTitle || ''}". 사용자가 경력단절 기간 및 공백기 활동으로 "${value}"를 작성했습니다. 컨설턴트로서 이 경험(공백기 포함)이 직무 역량으로 전환될 수 있음을 상기시키는 1~2문장의 따뜻하고 다정한 짧은 반응(리액션)을 작성해주세요.`;
    } else if (step === 3) {
      prompt = `사용자가 자소서 초안을 제출했습니다. 컨설턴트로서 "초안을 정성껏 준비해주셔서 감사합니다. 이제 꼼꼼하게 다듬어 최상의 자소서로 심폐소생 해드리겠습니다." 취지의 짧은 1~2문장 반응(리액션)을 작성해주세요.`;
    } else {
      prompt = `사용자가 타겟 기업/업종 정보를 "${value}"로 입력했습니다. 이제 즉시 분석을 시작하겠다는 자신감 넘치는 짧은 1~2문장 반응(리액션)을 작성해주세요.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT_CONSULTANT,
        temperature: 0.7,
      },
    });

    res.json({ reaction: response.text?.trim() || '답변 감사드립니다. 다음 내용으로 진행하겠습니다.' });
  } catch (error: any) {
    console.error('Error generating reaction:', error);
    res.json({ reaction: '좋은 정보를 제공해주셔서 감사합니다! 계속 진행하겠습니다.' });
  }
});

// API endpoint for generating the 5-step report
app.post('/api/consult/report', async (req, res) => {
  try {
    const { jobTitle, breakPeriodAndActivities, resumeDraft, targetCompany } = req.body;

    if (!jobTitle || !resumeDraft) {
      return res.status(400).json({ error: '지원 직무와 자기소개서 초안은 필수 항목입니다.' });
    }

    const ai = getGenAI();

    const userPrompt = `
다음 구직자의 정보를 분석하여 [전문가 첨삭 리포트]를 작성해주세요.

[구직자 제출 정보]
- ① 지원 직무: ${jobTitle}
- ② 경력단절 기간 및 공백기 주요 활동: ${breakPeriodAndActivities || '특별한 작성 사항 없음 / 없음'}
- ③ 자기소개서 초안:
${resumeDraft}
- ④ 타겟 기업 / 업종: ${targetCompany || '일반 중소/중견기업 (특정 업종 미지정)'}

[반드시 준수할 분석 지침]
1. 경력단절 기간 자체는 절대 감점이나 약점으로 지적하지 마십시오.
2. 공백기 동안의 활동(육아, 돌봄, 가계예산 관리, 학사일정 조정, 봉사, 직업훈련, 자격증 취득, 소규모 경제활동 등)을 수치화 및 비즈니스 언어로 재구성하여 직무 역량(다중 업무 처리, 일정 관리, 회계 감각, 고객 응대, 성실성 등)으로 연결하는 브릿지 전략을 반드시 포함하세요.
3. '열심히', '최선을 다해', '성실하게'와 같은 모호한 표현을 지적하고, 숫자와 STAR(Situation, Task, Action, Result) 구조를 적용한 명확한 Before & After 예시 2개를 직접 작성하세요.
4. 인사담당자의 Secret Tip 섹션에는 새일센터 직업교육훈련, 새일여성인턴십, 국민내일배움카드 등 새일센터 프로그램을 활용하여 재취업 의지 및 실무 적응력을 어필하는 구체적 소재와 팁을 제안하세요.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_PROMPT_CONSULTANT,
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallEvaluation: {
              type: Type.OBJECT,
              properties: {
                grade: {
                  type: Type.STRING,
                  description: '등급: A (우수), B (보통), C (미흡) 중 하나',
                },
                summary: {
                  type: Type.STRING,
                  description: '종합 평가 요약 내용',
                },
                firstImpression: {
                  type: Type.STRING,
                  description: '인사담당자의 첫인상 한 줄 평 (큰따옴표 포함 어조)',
                },
              },
              required: ['grade', 'summary', 'firstImpression'],
            },
            topWeaknesses: {
              type: Type.ARRAY,
              description: '치명적 약점 TOP 3 (경력단절 자체 제외)',
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: '약점 명칭 (예: 직무 역량 가시성 부족, 추상적 동사 사용)' },
                  reasonAndAnalysis: { type: Type.STRING, description: '구체적인 이유 및 인사담당자 관점의 분석' },
                },
                required: ['title', 'reasonAndAnalysis'],
              },
            },
            careerBreakBridge: {
              type: Type.OBJECT,
              description: '경력단절 브릿지 전략',
              properties: {
                gapActivities: { type: Type.STRING, description: '공백기 주요 활동 요약' },
                bridgeProposal: { type: Type.STRING, description: '당당하고 매끄러운 재구성 문장 예시' },
                transferrableCompetency: { type: Type.STRING, description: '어떤 직무 역량으로 전환되는지 명시한 연결 포인트' },
              },
              required: ['gapActivities', 'bridgeProposal', 'transferrableCompetency'],
            },
            sentenceCPR: {
              type: Type.ARRAY,
              description: '문장 심폐소생술 (Before & After) 2개',
              items: {
                type: Type.OBJECT,
                properties: {
                  worstSentence: { type: Type.STRING, description: '초안의 워스트 문장' },
                  bestSentence: { type: Type.STRING, description: '수치와 직무 키워드가 포함된 베스트 문장' },
                  keyPoints: { type: Type.STRING, description: '수정 포인트 (수치화, STAR 적용, 직무 키워드 반영 등)' },
                },
                required: ['worstSentence', 'bestSentence', 'keyPoints'],
              },
            },
            secretTips: {
              type: Type.OBJECT,
              description: '인사담당자의 Secret Tip (새일센터 연계 등)',
              properties: {
                mainTip: { type: Type.STRING, description: '새일센터 및 채용담당자 관점 핵심 조언' },
                saeilProgramPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '강조하면 좋은 소재 리스트 (직업훈련, 인턴십, 자격증 등)',
                },
              },
              required: ['mainTip', 'saeilProgramPoints'],
            },
          },
          required: ['overallEvaluation', 'topWeaknesses', 'careerBreakBridge', 'sentenceCPR', 'secretTips'],
        },
      },
    });

    const reportText = response.text || '{}';
    const reportData = JSON.parse(reportText);

    res.json(reportData);
  } catch (error: any) {
    console.error('Error generating report:', error);
    res.status(500).json({
      error: '리포트 생성 중 오류가 발생했습니다. 다시 시도해주세요.',
      details: error?.message || String(error),
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
