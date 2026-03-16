// src/generator.mjs
import Anthropic from '@anthropic-ai/sdk';

export function buildPrompt(culture) {
  return `당신은 기업 채용 2차 면접(컬처핏) 전문가입니다.

회사: ${culture.company}
핵심 가치: ${culture.values.join(', ')}
키워드: ${culture.keywords.join(', ')}
면접 스타일: ${culture.interviewStyle}

당신은 이 회사의 문화와 가치에 맞는 2차 면접 질문을 생성합니다.
질문은 지원자의 이력서와 경력에 기반하여 구체적이어야 합니다.`;
}

export function buildUserPrompt({ role, experience, resumeText, count, lang }) {
  const langInstruction = lang === 'en' ? 'Generate all questions in English.' : '모든 질문을 한국어로 생성하세요.';

  return `다음 지원자의 2차 면접(컬처핏) 질문을 생성해주세요.

- 직무: ${role}
- 경력: ${experience}
- 이력서 내용:
${resumeText}

요구사항:
- 카테고리당 ${count}개 질문 생성
- 각 질문에 평가 포인트(evaluationPoint)와 후속 질문(followUp) 포함
- 이력서 내용에 기반한 구체적 질문 포함
- ${langInstruction}

반드시 아래 JSON 형식으로만 응답하세요:
{
  "categories": [
    {
      "name": "카테고리명",
      "questions": [
        {
          "question": "질문 내용",
          "evaluationPoint": "이 질문으로 평가하려는 포인트",
          "followUp": "후속 질문"
        }
      ]
    }
  ]
}`;
}

export async function generateQuestions({ culture, role, experience, resumeText, count, lang }) {
  const client = new Anthropic();

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: buildPrompt(culture),
    messages: [
      {
        role: 'user',
        content: buildUserPrompt({ role, experience, resumeText, count, lang })
      }
    ]
  });

  const text = response.content[0].text;

  // JSON 블록 추출 (```json ... ``` 또는 순수 JSON)
  const jsonMatch = text.match(/```json\s*([\s\S]*?)```/) || text.match(/(\{[\s\S]*\})/);
  if (!jsonMatch) {
    throw new Error('AI 응답에서 JSON을 파싱할 수 없습니다.');
  }

  return JSON.parse(jsonMatch[1]);
}
