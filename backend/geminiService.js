// geminiService.js
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { ANALYSIS_PROMPT, ANALYSIS_SCHEMA } = require('./constants.js');

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const apiVersion = process.env.GOOGLE_API_VERSION || 'v1';
const configuredModel = process.env.GOOGLE_MODEL || 'models/gemini-1.5-flash';
const modelName = configuredModel.startsWith('models/')
  ? configuredModel
  : `models/${configuredModel}`;

const genAI = new GoogleGenerativeAI(API_KEY, { apiVersion });

async function analyzeImage(base64Image) {
  try {
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_SCHEMA,
      },
    });

    const response = await model.generateContent([
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Image,
        },
      },
      {
        text: ANALYSIS_PROMPT,
      },
    ]);

    const jsonText = response.response.text().trim();
    const parsedResult = JSON.parse(jsonText);

    if (
      !parsedResult.demographics ||
      !parsedResult.emotionalState ||
      !parsedResult.injurySigns
    ) {
      throw new Error("API response is missing expected fields.");
    }

    return parsedResult;

  } catch (error) {
    console.error('Gemini API call failed:', error);
    if (error instanceof Error) {
        if (error.message.includes('API_KEY')) {
            throw new Error('API Key is invalid or missing. Please check your configuration.');
        }
        throw new Error(`Failed to analyze image: ${error.message}`);
    }
    throw new Error('An unknown error occurred while communicating with the AI model.');
  }
}

module.exports = { analyzeImage };