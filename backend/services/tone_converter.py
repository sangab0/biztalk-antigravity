import os
from pathlib import Path

from dotenv import load_dotenv
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_upstage import ChatUpstage

from prompts.templates import get_system_prompt

# 프로젝트 루트의 .env 파일에서 UPSTAGE_API_KEY를 로드한다.
PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(dotenv_path=PROJECT_ROOT / ".env")

# Upstage 공식 문서(console.upstage.ai) 기준 Solar Pro 4 모델 ID
SOLAR_MODEL_NAME = "solar-pro4"


def _build_chain():
    """ChatUpstage 기반 LangChain 변환 파이프라인을 생성한다."""
    api_key = os.getenv("UPSTAGE_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("UPSTAGE_API_KEY 환경 변수가 설정되지 않았습니다.")

    llm = ChatUpstage(model=SOLAR_MODEL_NAME)
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", "{system_prompt}"),
            ("human", "{text}"),
        ]
    )
    return prompt | llm | StrOutputParser()


def convert_tone(text: str, target_audience: str) -> str:
    """원문 텍스트를 지정된 수신 대상의 비즈니스 말투로 변환한다."""
    system_prompt = get_system_prompt(target_audience)
    chain = _build_chain()
    result = chain.invoke({"system_prompt": system_prompt, "text": text})
    converted = result.strip()
    if not converted:
        raise RuntimeError("LLM 응답이 비어 있습니다.")
    return converted
