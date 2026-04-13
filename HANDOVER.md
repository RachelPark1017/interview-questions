# 인수인계 문서 - 2차 면접 질문 생성기

## 1. 도구 개요

| 항목 | 내용 |
|------|------|
| **목적** | 지원자 이력서를 넣으면 회사 핵심가치 기반 2차 면접(컬처핏) 질문지를 자동 생성 |
| **사용 시점** | 2차 면접 전, 지원자 이력서 수신 후 |
| **소요 시간** | 1인당 약 30초 (API 호출 포함) |
| **출력물** | 터미널 출력 + Markdown 파일 + PDF (선택) |
| **개발자** | 박예영 (RachelPark1017) |
| **최종 업데이트** | 2026-04 |

## 2. 사용 방식 2가지

이 도구는 **CLI 직접 실행**과 **Claude Code 스킬** 두 가지 방식으로 사용할 수 있습니다.

### 방식 A: CLI 직접 실행

터미널에서 직접 명령어를 실행합니다. Claude Code 없이도 사용 가능합니다.

```bash
node bin/interview.mjs -r ./이력서_홍길동.pdf --role "백엔드 개발자" -e "3년"
```

### 방식 B: Claude Code 스킬

Claude Code가 설치되어 있다면 대화형으로 더 편하게 사용할 수 있습니다.

```
# Claude Code에서 입력
/interview-questions 이력서_홍길동.pdf --role HR매니저 --exp 5년
```

스킬 모드에서는 Claude가 이력서를 직접 읽고 분석하여 질문을 생성합니다.

---

## 3. 초기 설정 (최초 1회)

### 3.1 사전 요구사항

- **Node.js** v18 이상 ([다운로드](https://nodejs.org/))
- **Anthropic API 키** ([발급](https://console.anthropic.com/))
- (선택) **Claude Code** ([설치](https://docs.anthropic.com/en/docs/claude-code/overview))

### 3.2 설치

```bash
git clone https://github.com/RachelPark1017/interview-questions.git
cd interview-questions
npm install
```

### 3.3 API 키 설정

```bash
cp .env.example .env
```

`.env` 파일에 API 키 입력:
```
ANTHROPIC_API_KEY=sk-ant-xxxxx
```

### 3.4 회사 문화 설정

이 도구의 핵심은 `config/culture.json`입니다. 회사의 핵심가치와 인재상에 맞게 설정해야 합니다.

```bash
# 예시 파일을 참고해서 수정
cp config/culture.example.json config/culture.json
```

**설정 항목 설명:**

```json
{
  "company": "회사명",
  "values": [
    "핵심가치1 - 설명",
    "핵심가치2 - 설명"
  ],
  "keywords": ["면접에서 확인할 역량/태도 키워드"],
  "interviewStyle": "면접 분위기 (예: 편안한 대화형, 진정성 있는 대화형)",
  "attitudeChecks": [
    {
      "name": "검증할 태도 항목명",
      "sampleQuestion": "이 태도를 확인하기 위한 예시 질문",
      "observationPoint": "답변에서 관찰할 포인트 (긍정 vs 부정 신호)"
    }
  ]
}
```

> `attitudeChecks`는 선택사항이지만, 설정하면 "태도 검증" 카테고리가 별도로 생성되어 컬처핏 판단에 매우 유용합니다.

### 3.5 Claude Code 스킬 등록 (선택)

```bash
mkdir -p ~/.claude/skills/interview-questions
cp skill/SKILL.md ~/.claude/skills/interview-questions/SKILL.md
cp config/culture.json ~/.claude/skills/interview-questions/culture.json
```

---

## 4. 일상 운영 가이드

### 4.1 기본 사용 흐름

```
1. 지원자 이력서(PDF/DOCX) 수신
2. CLI 실행 또는 Claude Code 스킬 호출
3. 생성된 질문지 검토 및 면접에서 활용
```

### 4.2 CLI 옵션 정리

| 옵션 | 필수 | 기본값 | 설명 |
|------|:----:|--------|------|
| `-r, --resume <경로>` | O | - | 이력서 파일 경로 |
| `--role <직무>` | O | - | 지원 직무 |
| `-e, --experience <경력>` | O | - | 경력 기간 |
| `-o, --output <폴더>` | - | `./output` | 저장 폴더 |
| `-c, --count <수>` | - | `3` | 카테고리당 질문 수 |
| `-l, --lang <ko/en>` | - | `ko` | 질문 언어 |
| `--name <이름>` | - | 파일명 | 지원자 이름 |

### 4.3 사용 예시

```bash
# 기본
node bin/interview.mjs -r ./이력서_김민수.pdf --role "프론트엔드 개발자" -e "2년"

# 질문 5개씩, 영어
node bin/interview.mjs -r ./resume.pdf --role "DevOps Engineer" -e "5 years" -c 5 -l en

# 이름 직접 지정
node bin/interview.mjs -r ./이력서.pdf --role "HR담당자" -e "신입" --name "이지은"
```

### 4.4 출력 파일

- **Markdown**: `output/{이름}_{직무}_{날짜}.md`
- **PDF 변환** (필요 시):
  ```bash
  npx md-to-pdf output/홍길동_백엔드개발자_2026-04-13.md
  ```

---

## 5. 커스터마이징

### 5.1 핵심가치 변경

회사 핵심가치가 바뀌면 `config/culture.json`의 `values`와 `keywords`를 수정합니다. 코드 수정은 필요 없습니다.

### 5.2 태도 검증 항목 추가/수정

`attitudeChecks` 배열에 항목을 추가하거나 수정합니다:

```json
{
  "name": "스트레스 대처",
  "sampleQuestion": "업무 마감이 촉박했던 상황에서 어떻게 대응하셨나요?",
  "observationPoint": "감정적 대응 vs 체계적 우선순위 조정"
}
```

### 5.3 질문 생성 모델 변경

`src/generator.mjs`의 `model` 값을 변경합니다:

```javascript
// 현재 설정
model: 'claude-sonnet-4-6'

// 더 빠르고 저렴하게
model: 'claude-haiku-4-5-20251001'

// 더 정교하게
model: 'claude-opus-4-6'
```

### 5.4 카테고리당 기본 질문 수 변경

`src/cli.mjs` 29행의 기본값을 수정합니다:

```javascript
.option('-c, --count <n>', '카테고리당 질문 수', '5')  // 3 → 5
```

---

## 6. 트러블슈팅

### API 키 오류
```
오류: ANTHROPIC_API_KEY가 설정되지 않았습니다.
```
-> `.env` 파일에 유효한 API 키가 있는지 확인. `sk-ant-`로 시작해야 합니다.

### 이력서 파싱 실패
```
지원하지 않는 파일 형식입니다
```
-> PDF 또는 DOCX만 지원합니다. 이미지 PDF(스캔본)는 텍스트 추출이 안 될 수 있으니, 텍스트 기반 PDF를 사용하세요.

### JSON 파싱 오류
```
AI 응답에서 JSON을 파싱할 수 없습니다.
```
-> 자동으로 1회 재시도합니다. 반복되면 이력서 텍스트가 너무 긴 경우일 수 있으니, 이력서를 요약본으로 교체해보세요.

### culture.json 누락
```
오류: config/culture.json 파일이 없습니다.
```
-> `config/culture.example.json`을 복사해서 `culture.json`으로 만들고 회사에 맞게 수정하세요.

### npm install 실패
-> Node.js v18 이상인지 확인: `node -v`

---

## 7. 비용 안내

- Claude API 사용량에 따라 과금됩니다
- 1회 실행당 약 4,000~8,000 토큰 사용 (이력서 길이에 따라 다름)
- Sonnet 모델 기준 1회당 약 $0.01~0.03 수준
- 월 100건 처리 시 약 $1~3 예상

---

## 8. 아키텍처

```
[이력서 PDF/DOCX]
       │
       ▼
  parser.mjs        ← 파일 읽기 + 텍스트 추출
       │
       ▼
  generator.mjs     ← culture.json + 이력서 → Claude API → JSON 질문 데이터
       │
       ▼
  output.mjs        ← 터미널 출력 + Markdown 저장
       │
       ▼
  cli.mjs           ← 전체 흐름 제어 (옵션 파싱 → 파싱 → 생성 → 출력)
```

---

## 9. 연락처

문제가 있거나 개선이 필요하면:

- **GitHub Issues**: https://github.com/RachelPark1017/interview-questions/issues
- **개발자**: 박예영 (RachelPark1017)
