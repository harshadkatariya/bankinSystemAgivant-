import OpenAI from "openai";
import dotenv from 'dotenv';
dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Extract bride & groom names using GPT-4o-mini
 */
const extractNames = async (text) => {
  console.log("AI Service extracting names using GPT-4o-mini...");

  try {
    const prompt = `
You are an AI that extracts structured data from OCR text.

Task:
Extract the following:
- Groom name (old name)
- Bride name (new name)

Rules:
- Understand messy OCR text
- Ignore noise or spelling issues
- Return ONLY valid JSON (no explanation)

Format:
{
  "extractedOldName": "Groom Name",
  "extractedNewName": "Bride Name"
}

Text:
${text}
`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0, // more consistent output
    });

    const resultText = response.choices[0].message.content.trim();

    // Safely parse JSON
    let parsed;
    try {
      parsed = JSON.parse(resultText);
    } catch (e) {
      console.error("JSON parsing failed, raw output:", resultText);

      return {
        extractedOldName: "Unknown",
        extractedNewName: "Unknown",
      };
    }

    console.log("AI Extraction complete:", parsed);

    return parsed;

  } catch (error) {
    console.error("GPT extraction failed:", error);

    return {
      extractedOldName: "Jane Doe",
      extractedNewName: "Jane Smith",
    };
  }
};

export { extractNames };




// //3
// import { pipeline } from '@xenova/transformers';

// let nerPipeline;

// const loadModel = async () => {
//   if (!nerPipeline) {
//     nerPipeline = await pipeline('ner', 'Xenova/bert-base-NER');
//   }
//   return nerPipeline;
// };

// // Clean weird OCR tokens
// const cleanName = (name) => {
//   return name
//     .replace(/[^A-Za-z\s]/g, '')
//     .replace(/\s+/g, ' ')
//     .trim();
// };

// const extractNames = async (text) => {
//   console.log("AI Service extracting names using improved logic...");

//   try {
//     const ner = await loadModel();
//     const output = await ner(text);

//     // Step 1: Combine tokens into full names
//     let names = [];
//     let currentName = "";

//     output.forEach((item) => {
//       if (item.entity === "B-PER") {
//         if (currentName) names.push(cleanName(currentName));
//         currentName = item.word;
//       } else if (item.entity === "I-PER") {
//         currentName += " " + item.word;
//       }
//     });

//     if (currentName) names.push(cleanName(currentName));

//     // Remove duplicates & small junk
//     names = [...new Set(names)].filter(n => n.length > 3);

//     console.log("Detected names:", names);

//     // Step 2: Context-based matching
//     let oldName = "";
//     let newName = "";

//     const lowerText = text.toLowerCase();

//     names.forEach((name) => {
//       const nameLower = name.toLowerCase();

//       // Check nearby context
//       if (lowerText.includes(`bride`) && lowerText.includes(nameLower)) {
//         newName = name;
//       }

//       if (lowerText.includes(`groom`) && lowerText.includes(nameLower)) {
//         oldName = name;
//       }
//     });

//     // Step 3: Smart fallback
//     if (!oldName || !newName) {
//       if (names.length >= 2) {
//         oldName = oldName || names[0];
//         newName = newName || names[1];
//       } else if (names.length === 1) {
//         oldName = names[0];
//         newName = names[0];
//       } else {
//         oldName = "Unknown";
//         newName = "Unknown";
//       }
//     }

//     console.log(`Final Output → Old: ${oldName}, New: ${newName}`);

//     return {
//       extractedOldName: oldName,
//       extractedNewName: newName,
//     };

//   } catch (error) {
//     console.error("AI extraction failed:", error);

//     return {
//       extractedOldName: "Jane Doe",
//       extractedNewName: "Jane Smith",
//     };
//   }
// };

// export { extractNames };










//2

// import { pipeline } from '@xenova/transformers';

// // Load model once (IMPORTANT ⚠️)
// let nerPipeline;

// const loadModel = async () => {
//   if (!nerPipeline) {
//     nerPipeline = await pipeline('ner', 'Xenova/bert-base-NER');
//   }
//   return nerPipeline;
// };

// /**
//  * AI-based name extraction using Hugging Face NER
//  */
// const extractNames = async (text) => {
//   console.log("AI Service extracting names using BERT NER...");

//   try {
//     const ner = await loadModel();

//     const output = await ner(text);

//     // Extract PERSON entities
//     let names = [];
//     let currentName = "";

//     output.forEach((item) => {
//       if (item.entity === "B-PER") {
//         if (currentName) names.push(currentName.trim());
//         currentName = item.word;
//       } else if (item.entity === "I-PER") {
//         currentName += " " + item.word;
//       }
//     });

//     if (currentName) names.push(currentName.trim());

//     // Assign names
//     let oldName = names[0] || "Unknown";
//     let newName = names[1] || "Unknown";

//     console.log(`AI Extraction complete. Old: ${oldName}, New: ${newName}`);

//     return {
//       extractedOldName: oldName,
//       extractedNewName: newName,
//     };

//   } catch (error) {
//     console.error("AI extraction failed:", error);

//     return {
//       extractedOldName: "Jane Doe",
//       extractedNewName: "Jane Smith",
//     };
//   }
// };

// export { extractNames };











//1


// /**
//  * Mocks AI logic to extract names from OCR text
//  */
// const extractNames = (text) => {
//   console.log("AI Service extracting names from text...");
//   // Basic mock extraction using simple regex/heuristics to simulate AI
//   // We'll look for keywords like "Bride" and "Groom" or standard patterns,
//   // For the MVP, if we don't find it easily we just extract the first 2 capitalized segments
  
//   let oldName = "";
//   let newName = "";

//   const brideMatch = text.match(/Bride\s+name[:\-]?\s*([A-Za-z\s]+)/i);
//   const groomMatch = text.match(/Groom\s+name[:\-]?\s*([A-Za-z\s]+)/i);

//   if (brideMatch && brideMatch[1]) {
//     newName = brideMatch[1].trim();
//   }
//   if (groomMatch && groomMatch[1]) {
//     oldName = groomMatch[1].trim();
//   }

//   // Fallback if not found via bride/groom exact match
//   if (!oldName || !newName) {
//     const lines = text.split('\n').filter(l => l.trim().length > 0);
//     // As a dumb mock, pick first names that look like Names
//     const names = lines.map(l => l.match(/([A-Z][a-z]+ [A-Z][a-z]+)/)).filter(Boolean).map(m => m[1]);
//     if (names.length >= 2) {
//       if (!oldName) oldName = names[0];
//       if (!newName) newName = names[1];
//     } else {
//       oldName = "Jane Doe"; // Fallback to ensure we have data
//       newName = "Jane Smith";
//     }
//   }

//   console.log(`AI Extraction complete. Old: ${oldName}, New: ${newName}`);
//   return { extractedOldName: oldName, extractedNewName: newName };
// };

// module.exports = {
//   extractNames
// };
