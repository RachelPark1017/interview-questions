# interview-questions

이력서(PDF/DOCX)를 읽고 회사 핵심가치 기반 **2차 면접(컬처핏) 질문지**를 자동 생성하는 CLI 도구입니다.

Claude API를 사용하여 지원자의 이력서 내용에 맞는 구체적인 면접 질문을 카테고리별로 생성합니다.

## 주요 기능

- 이력서 자동 파싱 (PDF, DOCX)
- 회사 핵심가치/인재상 기반 맞춤형 질문 생성
- 카테고리별 질문 + 평가 포인트 + 후속 질문 구조
- 태도 검증 항목 (피드백 수용성, 조직 적응 등) 자동 반영
- 터미널 컬러 출력 + Markdown/PDF 저장
- 한국어/영어 지원

## 설치

```bash
git clone https://github.com/RachelPark1017/interview-questions.git
cd interview-questions
npm install
```

## 설정

### 1. API 키 설정

```bash
cp .env.example .env
```

`.env` 파일을 열고 Anthropic API 키를 입력합니다:

```
ANTHROPIC_API_KEY=sk-ant-xxxxx
```

> API 키는 [Anthropic Console](https://console.anthropic.com/)에서 발급받을 수 있습니다.

### 2. 회사 문화 설정

`config/culture.json`을 회사에 맞게 수정합니다. 예시 파일(`config/culture.example.json`)을 참고하세요.

```bash
cp config/culture.example.json config/culture.json
# culture.json을 회사에 맞게 수정
```

**culture.json 구조:**

| 필드 | 설명 | 예시 |
|------|------|------|
| `company` | 회사명 | `"ABC Corp"` |
| `values` | 핵심가치 목록 (3~6개) | `["열정", "협력", "성장"]` |
| `keywords` | 면접 확인 역량/태도 키워드 | `["자기주도성", "몰입"]` |
| `interviewStyle` | 면접 분위기 | `"편안한 대화형"` |
| `attitudeChecks` | 태도 검증 항목 (선택) | 아래 참조 |

**attitudeChecks 항목:**

```json
{
  "name": "피드백 수용성",
  "sampleQuestion": "업무 방식을 바꿔야 했던 경험이 있나요?",
  "observationPoint": "상대 탓 vs 본인 변화 중심 답변"
}
```

## 사용법

```bash
node bin/interview.mjs \
  -r <이력서_경로>        \
  --role <지원직무>       \
  -e <경력기간>           \
  [-o <출력_디렉토리>]    \
  [-c <카테고리당_질문수>] \
  [-l <ko|en>]           \
  [--name <지원자명>]
```

### 옵션 상세

| 옵션 | 필수 | 기본값 | 설명 |
|------|------|--------|------|
| `-r, --resume <path>` | O | - | 이력서 파일 경로 (PDF/DOCX) |
| `--role <role>` | O | - | 지원 직무 |
| `-e, --experience <exp>` | O | - | 경력 기간 (예: "3년", "신입") |
| `-o, --output <dir>` | X | `./output` | 출력 디렉토리 |
| `-c, --count <n>` | X | `3` | 카테고리당 질문 수 |
| `-l, --lang <lang>` | X | `ko` | 질문 언어 (ko/en) |
| `--name <name>` | X | 파일명 | 지원자 이름 |

### 실행 예시

```bash
# 기본 실행
node bin/interview.mjs -r ./이력서_홍길동.pdf --role "백엔드 개발자" -e "3년"

# 영어 질문, 카테고리당 5개
node bin/interview.mjs -r ./resume.pdf --role "Frontend Developer" -e "5 years" -l en -c 5

# 지원자 이름 직접 지정
node bin/interview.mjs -r ./이력서.pdf --role "HR매니저" -e "7년" --name "홍길동"
```

### 출력 결과

**터미널 출력:**
```
━━━ 2차 면접 질문지 ━━━
홍길동 | 백엔드 개발자 | 경력 3년 | 2026-04-13

■ 열정 (Passion)

  1. 이전 프로젝트에서 기술적 난관에 부딪혔을 때 어떻게 해결하셨나요?
     평가 포인트: 문제 해결 과정에서의 끈기와 학습 의지
     후속 질문: 그 경험이 이후 업무 방식에 어떤 변화를 가져왔나요?

━━━━━━━━━━━━━━━━━━━━━━━━
```

**파일 저장:** `output/홍길동_백엔드개발자_2026-04-13.md`

## 프로젝트 구조

```
interview-questions/
├── bin/
│   └── interview.mjs          # CLI 진입점
├── src/
│   ├── cli.mjs                # CLI 옵션 파싱 및 메인 흐름
│   ├── generator.mjs          # Claude API 호출 및 질문 생성
│   ├── parser.mjs             # 이력서 파싱 (PDF/DOCX)
│   ├── output.mjs             # 터미널 출력 + Markdown 저장
│   └── *.test.mjs             # 테스트 파일
├── config/
│   ├── culture.json           # 회사 문화 설정 (수정 필요)
│   └── culture.example.json   # 설정 예시 파일
├── skill/
│   └── SKILL.md               # Claude Code 스킬 명세
├── output/                    # 생성된 질문지 저장 폴더
├── .env.example               # 환경변수 템플릿
└── package.json
```

## Claude Code 스킬로 사용하기

이 도구를 Claude Code 스킬로 등록하면 `/interview-questions` 명령어로 바로 사용할 수 있습니다.

```bash
# skill 폴더를 Claude Code 스킬 디렉토리에 복사
cp -r skill/SKILL.md ~/.claude/skills/interview-questions/SKILL.md
cp config/culture.json ~/.claude/skills/interview-questions/culture.json
```

스킬 사용법은 [HANDOVER.md](./HANDOVER.md)를 참고하세요.

## 테스트

```bash
npm test
```

## 기술 스택

- **Runtime:** Node.js (ESM)
- **AI:** Claude API (@anthropic-ai/sdk)
- **CLI:** Commander.js
- **파싱:** pdf-parse (PDF), mammoth (DOCX)
- **출력:** chalk (터미널), md-to-pdf (PDF 변환)
