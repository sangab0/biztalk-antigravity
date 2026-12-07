import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from models.schemas import HealthResponse
from routers import convert

PROJECT_ROOT = Path(__file__).resolve().parent.parent
FRONTEND_DIR = PROJECT_ROOT / "frontend"

load_dotenv(dotenv_path=PROJECT_ROOT / ".env")


def _get_allowed_origins() -> list[str]:
    """로컬/배포 환경 전환을 위해 ALLOWED_ORIGINS 환경 변수를 읽어온다."""
    raw_origins = os.getenv("ALLOWED_ORIGINS", "*").strip()
    if not raw_origins or raw_origins == "*":
        # 배포 시 ALLOWED_ORIGINS 환경 변수에 실제 프론트엔드 도메인을 지정한다.
        return ["*"]
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


app = FastAPI(
    title="업무 말투 변환기 API",
    description="Upstage Solar-Pro4 기반 비즈니스 말투 변환 서비스 API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(convert.router, prefix="/api")


@app.get("/health", response_model=HealthResponse, tags=["health"])
def health_check() -> HealthResponse:
    """서버 상태를 확인한다."""
    return HealthResponse(status="ok")


for asset_dir in ("css", "js"):
    target_dir = FRONTEND_DIR / asset_dir
    if target_dir.is_dir():
        app.mount(f"/{asset_dir}", StaticFiles(directory=str(target_dir)), name=asset_dir)


@app.get("/", include_in_schema=False)
def serve_index():
    """프론트엔드 메인 페이지(index.html)를 서빙한다."""
    index_path = FRONTEND_DIR / "index.html"
    if index_path.is_file():
        return FileResponse(index_path)
    return JSONResponse(
        content={
            "message": "프론트엔드(index.html)가 아직 생성되지 않았습니다. /docs에서 API를 확인할 수 있습니다."
        }
    )
