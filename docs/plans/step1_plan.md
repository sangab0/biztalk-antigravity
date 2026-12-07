# STEP 1. 환경 준비 구현 계획

## 1. 사전 조사 결과 (`context7` / 환경 확인)
- **Python 버전**: `Python 3.12.10` (PRD 요구사항 3.11+ 충족)
- **Git 원격 저장소**: `origin` → `https://github.com/sangab0/biztalk-antigravity.git` (`main` 브랜치)
- **`.env` 파일**: 프로젝트 루트에 이미 존재 확인 (보안 규칙상 내용 열람·수정 제외)
- **공식 문서/패키지 조사 (`context7` & PyPI)**:
  - `fastapi`: 최신 `0.165.0` (FastAPI 0.112.0+ 공식 권장 방식인 `fastapi[standard]` 사용 시 `uvicorn[standard]` 포함)
  - `uvicorn`: 최신 `0.55.0`
  - `langchain`: `1.3.0`+ (`1.x` 계열)
  - `langchain-upstage`: 최신 `0.7.7` (`ChatUpstage` 제공)
  - `python-dotenv`: 최신 `1.2.4`
  - `pydantic`: 최신 `2.14.3`
  - *(참고 — STEP 2 대비)* Upstage 공식 문서(`console.upstage.ai`) 기준 Solar Pro 4 모델 ID는 소문자 `solar-pro4` (또는 `solar-pro4-260806`)임

---

## 2. 실행 단계

1. **디렉토리 구조 생성**
   - `backend/routers/`, `backend/services/`, `backend/prompts/`, `backend/models/`
   - `frontend/css/`, `frontend/js/`
2. **`.gitignore` 업데이트**
   - 기존 `.env`, `.agents/` 유지
   - `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/` 추가
3. **`backend/requirements.txt` 작성**
   - 조사한 최신 호환 버전 명시:
     - `fastapi[standard]>=0.165.0`
     - `uvicorn>=0.55.0`
     - `langchain>=1.3.0`
     - `langchain-upstage>=0.7.7`
     - `python-dotenv>=1.2.4`
     - `pydantic>=2.14.3`
4. **가상환경(`.venv`) 생성 및 패키지 설치** *(사용자 승인 후 실행)*
   - `python -m venv .venv`
   - `.venv\Scripts\python.exe -m pip install -r backend/requirements.txt`
   - 설치 결과(`pip list`) 및 주요 모듈 import 검증 (`fastapi`, `uvicorn`, `langchain`, `langchain_upstage`, `dotenv`, `pydantic`)
5. **문서 업데이트**
   - `PRD_업무말투변환기.md`의 `2. 완료 체크리스트` (`.env` 및 `.gitignore` 항목) 및 `8. 단계별 구현 순서` (`[x] STEP 1. 환경 준비`) 체크 표시 반영

---

## 3. 영향 범위
- 신규 생성: `backend/` 하위 디렉토리 및 `backend/requirements.txt`, `frontend/` 하위 디렉토리, `.venv/`
- 수정: `.gitignore`, `PRD_업무말투변환기.md`
