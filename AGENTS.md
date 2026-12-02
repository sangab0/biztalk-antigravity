# AGENTS.md — 업무 말투 변환기 (`biztalk_antigravity`)

이 문서는 `biztalk_antigravity` 프로젝트에서 Antigravity가 코드를 조사·설계·구현·검증할 때 반드시 따라야 하는 프로젝트 개요와 작업 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **프로젝트명**: 업무 말투 변환기 (One Day 바이브 코딩 프로젝트)
- **핵심 목적**: 사용자가 전하고 싶은 말을 편하게 입력하고 수신 대상을 선택하면, AI가 상황에 맞는 비즈니스 말투로 자동 변환해 주는 웹 서비스
- **핵심 목표**: "완벽한 서비스"가 아니라 **실제로 작동하는 핵심 기능(MVP)**을 빠르고 정확하게 완성하는 것
- **전체 흐름**:
  `사용자 화면 (HTML/CSS/JS)` → `처리 서버 (Python FastAPI)` → `AI 모델 (LangChain + Upstage Solar-Pro4)`
- **기준 문서**:
  - [개요서_업무말투변환기.md](./개요서_업무말투변환기.md): 서비스 목적, 대상 사용자, 핵심 기능 요약
  - [PRD_업무말투변환기.md](./PRD_업무말투변환기.md): 완료 체크리스트, 기술 스택, API 명세, 디렉토리 구조, 단계별 구현 순서

---

## 2. 기술 스택 및 구조

### 기술 스택 (고정)
- **프론트엔드**: HTML5, CSS3, Vanilla JavaScript (ES6+) — React/Vue 등 별도 프론트엔드 프레임워크 도입 금지
- **백엔드**: Python 3.11+, FastAPI, Uvicorn, Pydantic
- **AI 연동**: 최신 `langchain`, `langchain-upstage`, Upstage `Solar-Pro4`
- **환경 변수**: `python-dotenv` (`.env`의 `UPSTAGE_API_KEY` 사용)
- **버전 관리 및 배포**: Git / GitHub, Vercel

### 현재 저장소 상태 및 목표 디렉토리 구조
현재 루트에는 기획 문서(`개요서_업무말투변환기.md`, `PRD_업무말투변환기.md`), `.gitignore`, `.env`, `.agents/` 설정만 존재하며 애플리케이션 코드는 구현 예정 상태입니다. 구현 시 PRD의 구조를 따릅니다.

```text
biztalk_antigravity/
├── .agents/                  # 로컬 에이전트 설정 (mcp_config.json, skills/)
├── .venv/                    # Python 가상환경 (Git 제외)
├── backend/
│   ├── main.py               # FastAPI 앱, CORS, 정적 페이지(index.html) 라우팅
│   ├── routers/convert.py    # /api/convert 라우터
│   ├── services/tone_converter.py  # LangChain + Upstage 연동 로직
│   ├── prompts/templates.py  # 수신 대상 4종 프롬프트 템플릿
│   ├── models/schemas.py     # Pydantic 요청/응답 스키마
│   └── requirements.txt      # 최신 호환 패키지 버전 명시
├── frontend/
│   ├── index.html            # 메인 UI
│   ├── css/style.css         # 스타일시트
│   └── js/app.js             # API 호출, 로딩 상태, 결과 복사 로직
├── .env                      # API 키 보관 (Git 제외)
├── .gitignore
├── AGENTS.md
├── PRD_업무말투변환기.md
└── 개요서_업무말투변환기.md
```

---

## 3. 기능 범위 및 API 계약

### 구현 필수 범위 (PRD 기준)
1. **백엔드**
   - `GET /health` → `200 OK` (`{"status": "ok"}`)
   - `POST /api/convert` → 원문(`text`)과 수신 대상(`target_audience`)을 받아 변환 결과 반환
   - 수신 대상 4종 분기 프롬프트 적용:
     - `boss` (상사/임원): 격식 있고 공손한 경어체
     - `colleague` (타팀 동료): 정중하고 협조적인 업무 어조
     - `client` (고객/외부): 친절하고 신뢰감 있는 서비스 어조
     - `team` (팀 내 동료): 간결하고 실무적인 어조
   - CORS 설정, Swagger UI(`/docs`) 제공, FastAPI에서 정적 페이지(`index.html`) 라우팅 지원
2. **프론트엔드**
   - 원문 입력창, 수신 대상 4종 선택 버튼(단일 선택/활성 상태 표시), `[변환하기]` 버튼
   - API 요청 중 로딩 표시, 변환 결과 출력, `[복사하기]` 클립보드 복사 기능

### API 요청/응답 스펙 (`POST /api/convert`)
- **요청**: `{"text": "<1자 이상 문자열>", "target_audience": "boss" | "colleague" | "client" | "team"}`
- **성공 (`200`)**: `{"converted_text": "...", "target_audience": "...", "original_text": "..."}`
- **검증 오류 (`422`)**: 필수 필드 누락 또는 허용되지 않은 `target_audience` 등
- **서버 오류 (`500`)**: LLM API 호출 실패 시 일관된 오류 메시지 반환

### 구현 제외 범위 (임의 추가 금지)
- 로그인 / 회원 관리 기능
- 변환 이력 저장 및 데이터베이스 연동
- 과도한 디자인 고도화 / 애니메이션 남발
- 복잡한 에러 재시도 로직
- PRD 체크리스트에 없는 부가 기능 추가

---

## 4. Antigravity 필수 준수 규칙

### 원칙 1. 완료 기준 우선 (Scope Control)
- 모든 구현은 `PRD_업무말투변환기.md`의 완료 체크리스트와 단계별 순서(STEP 1 → STEP 2 → STEP 3 → STEP 4)를 기준으로 진행합니다.
- 사용자가 명시적으로 요청하지 않은 기능이나 라이브러리(예: DB, 인증, 프론트엔드 프레임워크)를 임의로 추가하지 않습니다.

### 원칙 2. 조사 먼저, 구현 나중 (Research Before Coding)
- `langchain`, `langchain-upstage`(`ChatUpstage`), `fastapi`, `vercel` 설정 등 외부 패키지/API 연동 코드를 작성하기 전, **반드시 최신 사용법과 패키지 버전을 먼저 확인**합니다.
- `.agents/mcp_config.json`에 등록된 `context7` MCP나 공식 문서를 우선 참고해, 구버전 API나 폐기된 파라미터를 쓰지 않도록 합니다.
- **모델명 확인 주의**: `개요서_업무말투변환기.md` 일부에는 `Solar-Pro3` 표기가 있고, `PRD_업무말투변환기.md`에는 `Solar-Pro4`(`solar-Pro4` 표기 포함)가 명시되어 있습니다. 구현 전 Upstage 공식 API 문서에서 실제 유효한 최신 모델 ID 문자열을 확인한 뒤 적용합니다.

### 원칙 3. 버그 분석 먼저, 수정 나중 (Analyze Before Fixing)
- 실행 오류나 버그가 발생하면 임의로 코드를 덧대어 수정하지 않습니다.
- 먼저 **에러의 근본 원인을 분석해 사용자에게 설명**하고, 해결 방향을 확인한 뒤 최소 범위로 수정합니다.

### 보안 및 저장소 관리 규칙
- **`.env` 절대 보호**: `.env` 파일의 내용을 읽거나 출력하거나 수정하지 않으며, 코드에 `UPSTAGE_API_KEY` 등 실제 키 값을 하드코딩하지 않습니다.
- **`.gitignore` 유지**: `.env`, `.agents/`, `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/`가 버전 관리에서 제외되도록 유지합니다.
- **파괴적/민감 작업 제한**: 사전 사용자 확인 없이 패키지 설치, 가상환경 변경, `git commit`/`git push`, 강제 git 명령 등을 자동 실행하지 않습니다.

### 프론트엔드 및 도구 활용 지침
- UI 구현 시 PRD의 단순·명확한 UX를 최우선으로 하되, 스타일과 사용성 정리가 필요할 때는 `.agents/skills/frontend-design/SKILL.md`의 원칙을 참고해 과하지 않은 실무형 인터페이스를 유지합니다.
- 배포 환경 전환을 고려해 `frontend/js/app.js`의 `API_BASE`와 백엔드 CORS `allow_origins`는 로컬/배포 환경 전환이 명확히 보이도록 구성합니다.

### 검증 기준 (Verify)
- 백엔드 변경 후에는 서버 기동(`uvicorn main:app --reload --port 8000`), `GET /health`, `GET /docs`, `POST /api/convert` 응답을 확인합니다.
- 프론트엔드 변경 후에는 브라우저 또는 `.agents/mcp_config.json`의 `playwright` MCP를 활용해 입력 → 대상 선택 → 변환 → 로딩/결과 출력 → 복사 흐름을 확인합니다.
- 직접 실행해 확인한 명령, 파일 경로, 테스트 결과만 사실대로 보고합니다.

---
## 5. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기

- 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
- 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
- `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.