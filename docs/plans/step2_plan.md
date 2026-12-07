# STEP 2. 백엔드 구현 계획

## 1. 사전 조사 결과 (`context7` & 공식 문서)
- **Upstage Solar Pro 4 모델 ID (`console.upstage.ai`)**:
  - 공식 문서(`changelog`, `models/history`, `chat` 가이드) 기준 모델 ID는 소문자 **`solar-pro4`** (또는 버전 고정 ID `solar-pro4-260806`)임
  - *(주의)* `PRD_업무말투변환기.md`의 `solar-Pro4` 표기와 달리 실제 API 호출 시에는 공식 모델 ID **`solar-pro4`** 를 사용
- **LangChain + `langchain-upstage` 연동 방식**:
  - `from langchain_upstage import ChatUpstage`
  - `from langchain_core.prompts import ChatPromptTemplate`
  - `from langchain_core.output_parsers import StrOutputParser`
  - `.env`에서 `python-dotenv`의 `load_dotenv()`로 `UPSTAGE_API_KEY` 로드 후 `ChatUpstage(model="solar-pro4")` 인스턴스 생성
  - `prompt = ChatPromptTemplate.from_messages([("system", system_prompt), ("human", "{text}")])` → `chain = prompt | llm | StrOutputParser()` 파이프라인 구성
- **FastAPI 정적 페이지 & CORS (`fastapi.tiangolo.com`)**:
  - `CORSMiddleware`로 로컬/배포 origin 전환이 명확히 보이도록 `ALLOWED_ORIGINS` 구성
  - `StaticFiles` / `FileResponse`를 통해 루트(`/`)에서 `frontend/index.html` 및 정적 에셋(`/css`, `/js`) 서빙 지원 (STEP 3에서 프론트엔드 파일 생성 전에도 서버 기동 오류가 발생하지 않도록 안전하게 처리)

---

## 2. 구현 대상 및 단계

1. **`backend/models/schemas.py` 작성**
   - `TargetAudience = Literal["boss", "colleague", "client", "team"]`
   - `ConvertRequest(BaseModel)`: `text` (1자 이상 및 공백 전용 문자열 검증), `target_audience` (`TargetAudience`)
   - `ConvertResponse(BaseModel)`: `converted_text`, `target_audience`, `original_text`
   - `HealthResponse(BaseModel)`: `status: str = "ok"`
2. **`backend/prompts/templates.py` 작성**
   - 수신 대상 4종(`boss`, `colleague`, `client`, `team`)별 시스템 프롬프트 `PROMPTS` 정의
   - 프롬프트 조회 헬퍼 `get_system_prompt(target_audience: str) -> str` 구현
3. **`backend/services/tone_converter.py` 작성**
   - `load_dotenv()`로 `.env` 환경 변수 로드 (`UPSTAGE_API_KEY` 직접 로깅/노출 금지)
   - `ChatUpstage(model="solar-pro4")`와 `ChatPromptTemplate`, `StrOutputParser`를 조합한 `convert_tone(text: str, target_audience: str) -> str` 구현
   - API 키 미설정 또는 LLM 호출 오류 시 일관된 예외 처리
4. **`backend/routers/convert.py` 작성**
   - `APIRouter()` 생성 및 `POST /convert` 엔드포인트 구현 (`main.py`에서 `/api` prefix 연결 → `POST /api/convert`)
   - 요청 스키마(`ConvertRequest`) 검증 실패 시 `422`, LLM 호출 실패 시 `500` (`{"detail": "LLM API 호출 중 오류가 발생했습니다."}`) 반환
5. **`backend/main.py` 작성**
   - FastAPI 앱 생성 (Swagger UI `/docs` 제공)
   - `CORSMiddleware` 설정 (로컬/배포 환경 전환이 명확한 origin 목록 구성)
   - `GET /health` → `{"status": "ok"}`
   - `convert.router` 등록 (`prefix="/api"`)
   - 정적 파일(`frontend/css`, `frontend/js`) 및 `GET /` (`frontend/index.html`) 라우팅 구성
6. **검증 및 문서 최신화**
   - 패키지 import 및 `uvicorn main:app --port 8000` 로컬 서버 기동 확인
   - `GET /health`, `GET /docs`, `POST /api/convert`(정상 요청 + `422` 검증 오류) 응답 테스트
   - `PRD_업무말투변환기.md`의 `2. 완료 체크리스트`(백엔드 항목) 및 `8. 단계별 구현 순서`(`[x] STEP 2. 백엔드 구현`) 반영

---

## 3. 제외 범위 준수 확인
- 로그인/회원 관리, 변환 이력 DB 저장, 복잡한 재시도 로직 등 PRD에 없는 기능은 구현하지 않음

## 4. 영향 범위
- 신규 생성: `backend/models/schemas.py`, `backend/prompts/templates.py`, `backend/services/tone_converter.py`, `backend/routers/convert.py`, `backend/main.py` (및 필요 시 패키지 `__init__.py`)
- 수정: `PRD_업무말투변환기.md` (체크리스트 및 진행 상태 업데이트)
