import logging

logger = logging.getLogger(__name__)

def calculate_confidence(input_old: str, input_new: str, extracted_old: str, extracted_new: str) -> int:
    logger.info("Calculating confidence score...")
    score = 0
    
    def normalize(s: str) -> str:
        return (s or "").lower().strip()

    i_old = normalize(input_old)
    i_new = normalize(input_new)
    e_old = normalize(extracted_old)
    e_new = normalize(extracted_new)

    if i_old and i_old == e_old:
        score += 50
    elif i_old and i_old in e_old:
        score += 30  # Partial match

    if i_new and i_new == e_new:
        score += 50
    elif i_new and i_new in e_new:
        score += 30

    logger.info(f"Scoring check -> iOld:{i_old} eOld:{e_old} / iNew:{i_new} eNew:{e_new}. Score = {score}")
    return score
