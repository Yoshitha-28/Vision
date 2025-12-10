// frontend/src/geminiService.ts
import type { AnalysisResult } from './types.ts';

// This is the URL of the backend server we just built
const API_URL = '/api/analyze';

export async function analyzeImage(base64Image: string): Promise<AnalysisResult> {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
      body: JSON.stringify({ base64Image }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to get analysis from backend.');
    }

    const result = await response.json();
    return result as AnalysisResult;

  } catch (error) {
    console.error('Failed to analyze image:', error);
    throw error;
  }
}