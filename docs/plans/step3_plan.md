# STEP 3. 프론트엔드 구현 계획

## 1. 목표 및 구현 범위 (`PRD_업무말투변환기.md` 기준)
- **기술 스택**: HTML5, CSS3, Vanilla JavaScript (ES6+) — 프레임워크 미사용
- **구현 항목**:
  - 원문 텍스트 입력창 (`textarea#inputText`)
  - 수신 대상 4종 단일 선택 버튼 (`boss`, `colleague`, `client`, `team`) 및 `.active` 토글
  - `[변환하기]` 버튼 클릭 시 `POST /api/convert` 호출 및 입력값 검증
  - 요청 처리 중 로딩 상태(`#loadingIndicator`) 및 버튼 비활성화
  - 변환 결과 출력 (`textarea#outputText`) 및 오류 안내(`#statusMessage`)
  - `[복사하기]` 클립보드 복사 및 완료 피드백
- **제외 범위**: 로그인/회원 관리, 변환 이력 저장/DB, 과도한 애니메이션, 복잡한 재시도 로직

---

## 2. 구현 파일
1. `frontend/index.html`: 시맨틱 레이아웃, 접근성 속성(`aria-pressed`, `aria-live`), `css/style.css`·`js/app.js` 연결
2. `frontend/css/style.css`: 디자인 토큰(`#F6F8FB` 배경, `#FFFFFF` 패널, `#2563EB` 활성 강조), 반응형 4열/2열 버튼 그리드, 로딩 스피너, 상태 배너 스타일
3. `frontend/js/app.js`: `API_BASE = "http://localhost:8000"` 설정(배포 전환 주석 포함), 대상 단일 선택 토글, `fetch` API 연동, `422`/`500` 오류 메시지 추출, 클립보드 복사 로직

---

## 3. 검증 및 문서 최신화
- Playwright MCP로 `http://localhost:8000/` 접속 및 정적 파일(`css/style.css`, `js/app.js`) `200 OK` 로드 확인
- 미입력/미선택 검증 메시지, 수신 대상 단일 선택 `.active` 전환, `POST /api/convert` 호출 및 `500` 오류 안내 출력 확인
- *(참고)* Upstage API 키 크레딧 부족(`403`) 상태이므로, 크레딧 충전/키 갱신 후 `200 OK` 변환 결과 출력 및 `[복사하기]` 실동작 최종 확인 필요
- `PRD_업무말투변환기.md` 체크리스트(프론트엔드) 및 `STEP 3. 프론트엔드 구현` 완료 표시 반영
