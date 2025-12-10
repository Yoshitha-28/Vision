export interface AnalysisResult {
  demographics: {
    ageGroup: string | null;
    ageBracket: string | null;
    genderPresentation: string | null;
    disabilityVisibility: string | null;
  };
  emotionalState: {
    primaryEmotion: string | null;
    valence: string | null;
    notes?: string | null;
  };
  injurySigns: {
    visual: string | null;
    audible: string | null;
  };
}

