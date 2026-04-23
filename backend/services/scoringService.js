/**
 * Compare input names against extracted names to generate confidence score (0-100)
 */
const calculateConfidence = (inputOld, inputNew, extractedOld, extractedNew) => {
  console.log("Calculating confidence score...");
  let score = 0;
  
  const normalize = (str) => (str || "").toLowerCase().trim();

  const iOld = normalize(inputOld);
  const iNew = normalize(inputNew);
  const eOld = normalize(extractedOld);
  const eNew = normalize(extractedNew);

  if (iOld && iOld === eOld) {
    score += 50;
  } else if (iOld && eOld.includes(iOld)) {
    score += 30; // Partial match
  }

  if (iNew && iNew === eNew) {
    score += 50;
  } else if (iNew && eNew.includes(iNew)) {
    score += 30;
  }

  // If one exactly matches and the other partially matches, etc.
  console.log(`Scoring check -> iOld:${iOld} eOld:${eOld} / iNew:${iNew} eNew:${eNew}. Score = ${score}`);
  return score;
};

module.exports = {
  calculateConfidence
};
