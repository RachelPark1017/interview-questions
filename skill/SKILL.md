---
name: interview-questions
description: Use when user needs 2nd round culture-fit interview questions from a resume. Triggers: 면접 질문 생성, 컬처핏 질문, interview questions, 2차 면접 준비, 이력서 기반 질문, --setup for initial culture config
---

# 2차 면접 컬처핏 질문 생성기

이력서(PDF)를 읽고 회사 핵심가치 키워드 기반 맞춤형 2차 면접 질문을 카테고리별로 생성한다.

## Two Modes

```dot
digraph modes {
  "Args have --setup?" [shape=diamond];
  "Run Setup Mode" [shape=box];
  "culture.json exists?" [shape=diamond];
  "Error: run --setup first" [shape=box];
  "Run Generate Mode" [shape=box];

  "Args have --setup?" -> "Run Setup Mode" [label="yes"];
  "Args have --setup?" -> "culture.json exists?" [label="no"];
  "culture.json exists?" -> "Run Generate Mode" [label="yes"];
  "culture.json exists?" -> "Error: run --setup first" [label="no"];
}
```

---

## Setup Mode

**Trigger:** `/interview-questions --setup`

### Step 1: Ask for Culture Description
AskUserQuestion으로 회사 문화/핵심가치에 대한 자유로운 설명을 요청한다.
질문 예: "회사의 핵심가치, 인재상, 조직문화에 대해 자유롭게 설명해주세요."

### Step 2: Derive Keywords
설명에서 다음을 도출한다:
- **company**: 회사명
- **values**: 핵심가치 3-5개 (예: 협업, 주도성, 성장마인드)
- **keywords**: 면접 확인 역량/태도 키워드 3-5개 (예: 혁신, 신뢰, 전문성)
- **interviewStyle**: 면접 분위기 (예: 편안한 대화형)

도출 결과를 사용자에게 보여주고 확인받는다.

### Step 3: Save Config
확인받은 내용을 `~/.claude/skills/interview-questions/culture.json`에 저장한다:

```json
{
  "company": "회사명",
  "values": ["핵심가치1", "핵심가치2", "핵심가치3"],
  "keywords": ["키워드1", "키워드2", "키워드3"],
  "interviewStyle": "편안한 대화형"
}
```

완료 메시지: "핵심가치 설정이 완료되었습니다. 이제 `/interview-questions <이력서.pdf> --role <직무> --exp <경력>`으로 질문을 생성할 수 있습니다."

---

## Generate Mode

**Trigger:** `/interview-questions <이력서.pdf> --role <직무> --exp <경력> [--count 3] [--lang ko] [--name 지원자명]`

### Step 1: Load Config
`~/.claude/skills/interview-questions/culture.json`을 Read tool로 읽는다.
파일이 없으면: "핵심가치 설정이 필요합니다. `/interview-questions --setup`을 먼저 실행해주세요."

### Step 2: Parse Arguments
- 이력서 경로 (필수, PDF)
- `--role`: 지원 직무 (필수)
- `--exp`: 경력 기간 (필수)
- `--count`: 카테고리당 질문 수 (기본 3)
- `--lang`: ko 또는 en (기본 ko)
- `--name`: 지원자 이름 (미입력 시 파일명 사용)

누락된 필수 인자는 AskUserQuestion으로 물어본다.

### Step 3: Read Resume
Read tool로 PDF를 읽는다. 이력서에서 파악할 것:
- 지원자 이름 (--name 미입력 시)
- 주요 경력/프로젝트
- 기술 스택
- 이직/전환 이력
- 특이사항

### Step 4: Generate Questions
culture.json의 values 각각을 카테고리로 하여 질문을 생성한다.

**질문 설계 원칙:**
- 이력서의 구체적 내용(프로젝트명, 경력사항, 기술)을 질문에 반영
- 행동 질문(과거 경험)과 상황 질문(가정 시나리오) 혼합
- 각 질문에 평가 포인트와 후속 질문 포함
- 후속 질문은 더 깊이 파고드는 질문이어야 함
- 누구에게나 해당되는 일반적 질문 지양

**시스템 역할:**
당신은 기업 채용 2차 면접(컬처핏) 전문가입니다.
- 회사: {company}
- 핵심가치: {values}
- 키워드: {keywords}
- 면접 스타일: {interviewStyle}

### Step 5: Output

터미널에 출력한 뒤, 마크다운 → PDF로 저장한다.

**터미널 출력 형식:**
```
━━━ 2차 면접 질문지 ━━━
{이름} | {직무} | 경력 {경력} | {날짜}

■ {핵심가치 카테고리}

  1. {질문}
     평가 포인트: {평가 포인트}
     후속 질문: {후속 질문}

━━━━━━━━━━━━━━━━━━━━━━━━
```

**마크다운 파일 저장** (Write tool):
파일 경로: `./output/{이름}_{직무}_{YYYY-MM-DD}.md`
(output 디렉토리가 없으면 생성)

```markdown
# 2차 면접 질문지 - {이름} ({직무}, 경력 {경력})
생성일: {날짜}
핵심가치: {values 목록}

## {핵심가치 카테고리명}

1. {질문 - 이력서 내용 기반 구체적 질문}
   - **평가 포인트**: {이 질문으로 평가하려는 점}
   - **후속 질문**: {더 깊이 파고드는 질문}
```

**PDF 변환** (Bash tool):
md-to-pdf가 설치되어 있지 않으면 먼저 `npm install -g md-to-pdf` 실행.
```bash
npx md-to-pdf "./output/{이름}_{직무}_{YYYY-MM-DD}.md" \
  --css "body { font-family: 'Malgun Gothic', sans-serif; font-size: 12px; line-height: 1.8; } h1 { font-size: 20px; border-bottom: 2px solid #333; padding-bottom: 8px; } h2 { font-size: 16px; color: #1a5276; margin-top: 24px; border-left: 4px solid #1a5276; padding-left: 8px; } li { margin-bottom: 4px; }" \
  --pdf-options '{"format":"A4","margin":{"top":"20mm","bottom":"20mm","left":"15mm","right":"15mm"}}'
```

저장 완료 후: "질문지가 저장되었습니다: {PDF 파일경로}"
