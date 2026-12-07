from fastapi import APIRouter, HTTPException, status

from models.schemas import ConvertRequest, ConvertResponse
from services.tone_converter import convert_tone

router = APIRouter(tags=["convert"])


@router.post(
    "/convert",
    response_model=ConvertResponse,
    summary="업무 말투 변환",
    description="원문과 수신 대상을 받아 비즈니스 말투로 변환된 결과를 반환합니다.",
)
def convert_message(payload: ConvertRequest) -> ConvertResponse:
    """수신 대상에 맞게 원문 말투를 변환한다."""
    try:
        converted_text = convert_tone(
            text=payload.text,
            target_audience=payload.target_audience,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="LLM API 호출 중 오류가 발생했습니다.",
        ) from exc

    return ConvertResponse(
        converted_text=converted_text,
        target_audience=payload.target_audience,
        original_text=payload.text,
    )
