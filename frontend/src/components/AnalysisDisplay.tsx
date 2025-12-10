import React from 'react';
import type { AnalysisResult } from '../types';

interface AnalysisDisplayProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
}

const LoadingSkeleton = () => (
  <div className="space-y-4 animate-pulse">
    <div className="h-6 bg-gray-700 rounded w-1/3"></div>
    <div className="h-4 bg-gray-700 rounded w-2/3"></div>
    <div className="h-6 bg-gray-700 rounded w-1/3 mt-6"></div>
    <div className="h-4 bg-gray-700 rounded w-3/4"></div>
    <div className="h-4 bg-gray-700 rounded w-1/2"></div>
    <div className="h-6 bg-gray-700 rounded w-1/3 mt-6"></div>
    <div className="h-4 bg-gray-700 rounded w-2/3"></div>
  </div>
);

const ResultItem: React.FC<{ label: string; value: string | undefined | null }> = ({ label, value }) => {
  if (!value) return null;
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-700/50">
      <span className="text-gray-400">{label}</span>
      <span className="font-medium text-gray-100 text-right">{value}</span>
    </div>
  );
};

export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result, isLoading, error }) => {
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-red-400 bg-red-900/20 p-4 rounded-lg">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="font-semibold">Analysis Failed</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        <p>Click "Analyze Frame" to begin.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-indigo-400 mb-2">Demographics</h3>
        <div className="space-y-1">
          <ResultItem label="Age Group" value={result.demographics.ageGroup} />
          <ResultItem label="Age Bracket" value={result.demographics.ageBracket} />
          <ResultItem label="Gender Presentation" value={result.demographics.genderPresentation} />
          <ResultItem label="Disability Visibility" value={result.demographics.disabilityVisibility} />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-indigo-400 mb-2">Emotional State</h3>
        <div className="space-y-1">
          <ResultItem label="Primary Emotion" value={result.emotionalState.primaryEmotion} />
          <ResultItem label="Valence" value={result.emotionalState.valence} />
          <ResultItem label="Notes" value={result.emotionalState.notes || null} />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-indigo-400 mb-2">Injury Assessment</h3>
        <div className="space-y-1">
          <ResultItem label="Visual Signs" value={result.injurySigns.visual} />
          <ResultItem label="Audible Signs" value={result.injurySigns.audible} />
        </div>
      </div>
    </div>
  );
};

