import logging

logger = logging.getLogger(__name__)

def generate_summary(confidence: int, old_name: str, new_name: str, ext_old: str, ext_new: str) -> str:
    logger.info("Generating summary...")
    text = "Name change document verified. "
    
    if confidence == 100:
        text += f"Exact match found for old name ({old_name}) and new name ({new_name}). "
    elif confidence >= 80:
        text += f"Close match found. Extracted names: {ext_old}, {ext_new}. "
    else:
        text += f"Low confidence match. Extracted names: {ext_old}, {ext_new}. Manual review heavily advised. "

    text += f"Confidence: {confidence}%. "
    
    if confidence >= 80:
        text += "Recommended: Approve."
    else:
        text += "Recommended: Reject or request clearer document."

    return text
