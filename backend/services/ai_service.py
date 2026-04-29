import os
import json
import logging
import httpx
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "phi3"   # ✅ changed

async def extract_names(text: str) -> dict:
    logger.info("AI Service extracting names using Phi-3 (Ollama)...")

    try:
        prompt = f"""
Extract bride and groom names from the following OCR text.

IMPORTANT:
- Groom = old name
- Bride = new name
- Return ONLY valid JSON
- Do NOT add explanation
- Do NOT add extra text

Format:
{{
  "extractedOldName": "Groom Name",
  "extractedNewName": "Bride Name"
}}

Text:
{text}
"""

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                OLLAMA_URL,
                json={
                    "model": MODEL,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0   # ✅ stable output
                    }
                }
            )

        result = response.json()
        result_text = result.get("response", "").strip()

        # Extract JSON safely
        start = result_text.find("{")
        end = result_text.rfind("}") + 1
        clean_json = result_text[start:end]

        try:
            parsed = json.loads(clean_json)
            logger.info(f"Ollama Extraction complete: {parsed}")
            return parsed
        except json.JSONDecodeError:
            logger.error(f"JSON parsing failed, raw output: {result_text}")
            return {
                "extractedOldName": "Unknown",
                "extractedNewName": "Unknown"
            }

    except Exception as e:
        logger.error(f"Ollama extraction failed: {e}")
        return {
            "extractedOldName": "Jane Doe",
            "extractedNewName": "Jane Smith"
        }














# import os
# import json
# import logging
# import httpx
# from dotenv import load_dotenv

# load_dotenv()

# logger = logging.getLogger(__name__)

# OLLAMA_URL = "http://localhost:11434/api/chat"
# MODEL = "llama3"  # you can change model

# async def extract_names(text: str) -> dict:
#     logger.info("AI Service extracting names using Ollama...")

#     try:
#         prompt = f"""
# You are an AI that extracts structured data from OCR text.

# Task:
# Extract the following:
# - Groom name (old name)
# - Bride name (new name)

# Rules:
# - Understand messy OCR text
# - Ignore noise or spelling issues
# - Return ONLY valid JSON (no explanation)

# Format:
# {{
#   "extractedOldName": "Groom Name",
#   "extractedNewName": "Bride Name"
# }}

# Text:
# {text}
# """

#         async with httpx.AsyncClient(timeout=60.0) as client:
#             response = await client.post(
#                 OLLAMA_URL,
#                 json={
#                     "model": MODEL,
#                     "messages": [
#                         {"role": "user", "content": prompt}
#                     ],
#                     "stream": False
#                 }
#             )

#         result = response.json()
#         result_text = result["message"]["content"].strip()

#         # Clean response (sometimes models add extra text)
#         start = result_text.find("{")
#         end = result_text.rfind("}") + 1
#         clean_json = result_text[start:end]

#         try:
#             parsed = json.loads(clean_json)
#             logger.info(f"Ollama Extraction complete: {parsed}")
#             return parsed
#         except json.JSONDecodeError:
#             logger.error(f"JSON parsing failed, raw output: {result_text}")
#             return {
#                 "extractedOldName": "Unknown",
#                 "extractedNewName": "Unknown"
#             }

#     except Exception as e:
#         logger.error(f"Ollama extraction failed: {e}")
#         return {
#             "extractedOldName": "Jane Doe",
#             "extractedNewName": "Jane Smith"
#         }















# import os
# import json
# import logging
# from openai import OpenAI
# from dotenv import load_dotenv

# load_dotenv()

# logger = logging.getLogger(__name__)

# client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# async def extract_names(text: str) -> dict:
#     logger.info("AI Service extracting names using GPT-4o-mini...")

#     try:
#         prompt = f"""
# You are an AI that extracts structured data from OCR text.

# Task:
# Extract the following:
# - Groom name (old name)
# - Bride name (new name)

# Rules:
# - Understand messy OCR text
# - Ignore noise or spelling issues
# - Return ONLY valid JSON (no explanation)

# Format:
# {{
#   "extractedOldName": "Groom Name",
#   "extractedNewName": "Bride Name"
# }}

# Text:
# {text}
# """

#         response = client.chat.completions.create(
#             model="gpt-4o-mini",
#             messages=[
#                 {"role": "user", "content": prompt}
#             ],
#             temperature=0
#         )

#         result_text = response.choices[0].message.content.strip()

#         # Safely parse JSON
#         try:
#             parsed = json.loads(result_text)
#             logger.info(f"AI Extraction complete: {parsed}")
#             return parsed
#         except json.JSONDecodeError:
#             logger.error(f"JSON parsing failed, raw output: {result_text}")
#             return {{
#                 "extractedOldName": "Unknown",
#                 "extractedNewName": "Unknown"
#             }}

#     except Exception as e:
#         logger.error(f"GPT extraction failed: {e}")
#         return {{
#             "extractedOldName": "Jane Doe",
#             "extractedNewName": "Jane Smith"
#         }}
