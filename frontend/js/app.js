// 로컬/배포 환경 전환 시 백엔드 API 주소를 변경합니다.
const API_BASE = "http://localhost:8000";

const inputTextEl = document.getElementById("inputText");
const outputTextEl = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const statusMessage = document.getElementById("statusMessage");
const targetButtons = Array.from(document.querySelectorAll(".target-btn"));

let copyResetTimer = null;

/**
 * 상태 안내 메시지를 표시한다.
 * @param {string} message
 * @param {"success" | "error"} type
 */
function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.dataset.type = type;
  statusMessage.hidden = false;
}

/**
 * 상태 안내 메시지를 숨긴다.
 */
function clearStatus() {
  statusMessage.textContent = "";
  delete statusMessage.dataset.type;
  statusMessage.hidden = true;
}

/**
 * 수신 대상 버튼을 단일 선택(.active) 상태로 전환한다.
 * @param {HTMLButtonElement} selectedBtn
 */
function selectTarget(selectedBtn) {
  targetButtons.forEach((btn) => {
    const isSelected = btn === selectedBtn;
    btn.classList.toggle("active", isSelected);
    btn.setAttribute("aria-pressed", String(isSelected));
  });
}

/**
 * API 요청 중 로딩 UI 및 버튼 비활성화 상태를 전환한다.
 * @param {boolean} isLoading
 */
function setLoading(isLoading) {
  convertBtn.disabled = isLoading;
  convertBtn.textContent = isLoading ? "변환 중..." : "변환하기";
  loadingIndicator.hidden = !isLoading;
  targetButtons.forEach((btn) => {
    btn.disabled = isLoading;
  });
}

/**
 * 출력 내용 유무에 따라 복사 버튼 활성화 상태를 동기화한다.
 */
function syncCopyButton() {
  copyBtn.disabled = outputTextEl.value.trim().length === 0;
}

/**
 * FastAPI 오류 응답에서 사용자에게 표시할 메시지를 추출한다.
 * @param {unknown} payload
 * @returns {string}
 */
function extractErrorMessage(payload) {
  if (!payload || typeof payload !== "object") {
    return "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }

  const detail = payload.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const firstMsg = detail[0]?.msg;
    if (typeof firstMsg === "string" && firstMsg.trim()) {
      return `입력값을 확인해주세요: ${firstMsg}`;
    }
  }
  return "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
}

/**
 * 입력 텍스트와 수신 대상을 FastAPI 백엔드로 전송해 말투를 변환한다.
 */
async function convertTone() {
  clearStatus();

  const text = inputTextEl.value.trim();
  const activeTargetBtn = document.querySelector(".target-btn.active");
  const target = activeTargetBtn?.dataset.target;

  if (!text || !target) {
    showStatus("변환할 내용을 입력하고 수신 대상을 선택해주세요.", "error");
    return;
  }

  setLoading(true);
  outputTextEl.value = "";
  syncCopyButton();

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target_audience: target }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(extractErrorMessage(data));
    }

    outputTextEl.value = data?.converted_text ?? "";
    syncCopyButton();
    showStatus("업무 말투 변환이 완료되었습니다.", "success");
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : "서버와 통신하는 중 오류가 발생했습니다.";
    showStatus(message, "error");
  } finally {
    setLoading(false);
  }
}

/**
 * 변환 결과를 클립보드에 복사하고 완료 상태를 표시한다.
 */
async function copyResult() {
  const resultText = outputTextEl.value;
  if (!resultText.trim()) {
    return;
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(resultText);
    } else {
      outputTextEl.select();
      document.execCommand("copy");
    }

    copyBtn.textContent = "복사 완료";
    showStatus("변환 결과를 클립보드에 복사했습니다.", "success");

    if (copyResetTimer) {
      clearTimeout(copyResetTimer);
    }
    copyResetTimer = setTimeout(() => {
      copyBtn.textContent = "복사하기";
    }, 1800);
  } catch {
    showStatus("클립보드 복사에 실패했습니다. 직접 선택하여 복사해주세요.", "error");
  }
}

targetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectTarget(btn);
    clearStatus();
  });
});

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
