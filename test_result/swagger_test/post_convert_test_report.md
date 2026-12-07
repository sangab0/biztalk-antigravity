# POST /api/convert Swagger UI 자동 테스트 결과 보고서

## 1. 테스트 개요

- **테스트 일시**: 2026-12-07
- **대상 서버**: `http://localhost:8000` (Swagger UI: `http://localhost:8000/docs`)
- **대상 엔드포인트**: `POST /api/convert` (`ConvertRequest` → `ConvertResponse`)
- **테스트 도구**: Playwright MCP
- **공통 입력 원문 (`text`)**: `"내일 오전 회의 시간 2시로 바뀌었어. 관련 자료도 오늘 중으로 좀 보내줘."`
- **테스트 대상 (`target_audience`)**: `boss`, `colleague`, `client`, `team` (총 4종)

---

## 2. 테스트 결과 요약

| No | `target_audience` | 대상 설명 | HTTP 상태 코드 | 결과 | 비고 |
| :-: | :--- | :--- | :---: | :---: | :--- |
| 1 | `boss` | 상사/임원 | `500` | 실패 (에러 응답 확인) | `LLM API 호출 중 오류가 발생했습니다.` |
| 2 | `colleague` | 타팀 동료 | `500` | 실패 (에러 응답 확인) | `LLM API 호출 중 오류가 발생했습니다.` |
| 3 | `client` | 고객/외부 | `500` | 실패 (에러 응답 확인) | `LLM API 호출 중 오류가 발생했습니다.` |
| 4 | `team` | 팀 내 동료 | `500` | 실패 (에러 응답 확인) | `LLM API 호출 중 오류가 발생했습니다.` |

> **종합 판정**: FastAPI 서버의 요청 검증(`ConvertRequest`), 라우팅(`/api/convert`), 예외 처리(`500` 일관 응답 반환)는 정상 동작했으나, **Upstage API 크레딧 부족(`403`)으로 인해 실제 말투 변환(`200 OK`)은 4건 모두 실패**했습니다.

---

## 3. `target_audience`별 상세 테스트 결과

### 3-1. `boss` (상사/임원)
- **요청 Body**:
  ```json
  {
    "text": "내일 오전 회의 시간 2시로 바뀌었어. 관련 자료도 오늘 중으로 좀 보내줘.",
    "target_audience": "boss"
  }
  ```
- **HTTP Status**: `500 Internal Server Error`
- **응답 Body**:
  ```json
  {
    "detail": "LLM API 호출 중 오류가 발생했습니다."
  }
  ```
- **응답 Headers**: `content-type: application/json`, `content-length: 61`, `server: uvicorn`, `access-control-allow-origin: *`
- **스크린샷**: [post_convert_boss-2026-12-07T06-10-00-675Z.png](./post_convert_boss-2026-12-07T06-10-00-675Z.png)

### 3-2. `colleague` (타팀 동료)
- **요청 Body**:
  ```json
  {
    "text": "내일 오전 회의 시간 2시로 바뀌었어. 관련 자료도 오늘 중으로 좀 보내줘.",
    "target_audience": "colleague"
  }
  ```
- **HTTP Status**: `500 Internal Server Error`
- **응답 Body**:
  ```json
  {
    "detail": "LLM API 호출 중 오류가 발생했습니다."
  }
  ```
- **응답 Headers**: `content-type: application/json`, `content-length: 61`, `server: uvicorn`, `access-control-allow-origin: *`
- **스크린샷**: [post_convert_colleague-2026-12-07T06-10-47-181Z.png](./post_convert_colleague-2026-12-07T06-10-47-181Z.png)

### 3-3. `client` (고객/외부)
- **요청 Body**:
  ```json
  {
    "text": "내일 오전 회의 시간 2시로 바뀌었어. 관련 자료도 오늘 중으로 좀 보내줘.",
    "target_audience": "client"
  }
  ```
- **HTTP Status**: `500 Internal Server Error`
- **응답 Body**:
  ```json
  {
    "detail": "LLM API 호출 중 오류가 발생했습니다."
  }
  ```
- **응답 Headers**: `content-type: application/json`, `content-length: 61`, `server: uvicorn`, `access-control-allow-origin: *`
- **스크린샷**: [post_convert_client-2026-12-07T06-11-17-121Z.png](./post_convert_client-2026-12-07T06-11-17-121Z.png)

### 3-4. `team` (팀 내 동료)
- **요청 Body**:
  ```json
  {
    "text": "내일 오전 회의 시간 2시로 바뀌었어. 관련 자료도 오늘 중으로 좀 보내줘.",
    "target_audience": "team"
  }
  ```
- **HTTP Status**: `500 Internal Server Error`
- **응답 Body**:
  ```json
  {
    "detail": "LLM API 호출 중 오류가 발생했습니다."
  }
  ```
- **응답 Headers**: `content-type: application/json`, `content-length: 61`, `server: uvicorn`, `access-control-allow-origin: *`
- **스크린샷**: [post_convert_team-2026-12-07T06-15-12-780Z.png](./post_convert_team-2026-12-07T06-15-12-780Z.png)

---

## 4. `500 Internal Server Error` 원인 분석

1. `backend/routers/convert.py`의 `convert_message`가 `convert_tone()` 호출 중 발생한 예외를 잡아 `HTTP 500`과 `"LLM API 호출 중 오류가 발생했습니다."` 메시지로 반환했습니다.
2. `backend/services/tone_converter.py`의 `convert_tone('테스트', 'boss')`를 직접 호출해 실제 예외를 확인한 결과, Upstage API에서 아래와 같이 응답했습니다.
   ```text
   openai.PermissionDeniedError: Error code: 403 - API key suspended due to insufficient credit. Register your payment method at https://console.upstage.ai/billing to continue.
   ```
3. 즉, 코드나 스키마 오류가 아니라 **현재 `.env`에 설정된 `UPSTAGE_API_KEY`의 크레딧 소진으로 인해 API 키가 일시 정지(`suspended`)된 상태**가 직접 원인입니다.

---

## 5. 후속 조치 권장 사항

1. Upstage 콘솔(`https://console.upstage.ai/billing`)에서 결제 수단 등록 및 크레딧을 충전하거나, 유효한 새 `UPSTAGE_API_KEY`로 `.env`를 갱신합니다.
2. 서버(`uvicorn`) 재로드/재기동 후 `POST /api/convert`를 `boss`, `colleague`, `client`, `team` 순으로 재테스트하여 `200 OK` 및 변환 문구(`converted_text`) 품질을 검증합니다.
