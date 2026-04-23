/**
 * Generate human-readable summary based on confidence score
 */
const generateSummary = (confidence, oldName, newName, extOld, extNew) => {
  console.log("Generating summary...");
  let text = `Name change document verified. `;
  
  if (confidence === 100) {
    text += `Exact match found for old name (${oldName}) and new name (${newName}). `;
  } else if (confidence >= 80) {
    text += `Close match found. Extracted names: ${extOld}, ${extNew}. `;
  } else {
    text += `Low confidence match. Extracted names: ${extOld}, ${extNew}. Manual review heavily advised. `;
  }

  text += `Confidence: ${confidence}%. `;
  
  if (confidence >= 80) {
    text += `Recommended: Approve.`;
  } else {
    text += `Recommended: Reject or request clearer document.`;
  }

  return text;
};

module.exports = {
  generateSummary
};
