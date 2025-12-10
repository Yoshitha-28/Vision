
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { WebcamView } from '../components/WebcamView.tsx';
import { AnalysisDisplay } from '../components/AnalysisDisplay.tsx';
import { PermissionsGate } from '../components/PermissionsGate.tsx';
import { useWebcam } from './useWebcam.ts';
import { analyzeImage } from './services/geminiService.ts';
import type { AnalysisResult } from './types.ts';

// Loading Spinner Icon
const LoaderIcon = () => (
  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

// Sparkles Icon for the button
const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.39-3.423 3.595.045 4.871 3.33 3.439 4.828.048 1.83 4.401c.321.772 1.415.772 1.736 0l1.83-4.401 4.828-.048 3.33-3.439.045-4.871-3.423-3.595-4.753-.39-1.83-4.401Z" clipRule="evenodd" />
    </svg>
);


export default function App() {
  const { stream, error: webcamError, requestPermissions } = useWebcam({ video: true, audio: false });
  const videoRef = useRef<HTMLVideoElement>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    // Automatically request permissions on component mount.
    // If permissions are already granted, the stream will start.
    // If not, the browser will prompt the user.
    requestPermissions();
  }, [requestPermissions]);

  const handleAnalyze = useCallback(async () => {
    if (!videoRef.current) return;

    setIsLoading(true);
    setAnalysisError(null);
    setAnalysisResult(null);

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      setAnalysisError("Could not get canvas context.");
      setIsLoading(false);
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const base64Image = canvas.toDataURL('image/jpeg').split(',')[1];

    try {
      const result = await analyzeImage(base64Image);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setAnalysisError(err instanceof Error ? err.message : "An unknown error occurred during analysis.");
    } finally {
      setIsLoading(false);
    }
  }, [videoRef]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Persona Analyzer AI
          </h1>
          <p className="mt-2 text-lg text-gray-400">Real-time visual and emotional cue analysis.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-gray-800/50 rounded-2xl shadow-2xl overflow-hidden border border-gray-700">
            <PermissionsGate hasStream={!!stream} error={webcamError} onRequest={requestPermissions}>
              <WebcamView stream={stream} videoRef={videoRef} />
            </PermissionsGate>
          </div>

          <div className="lg:col-span-2 flex flex-col">
            <div className="flex-grow bg-gray-800/50 rounded-2xl shadow-2xl p-6 border border-gray-700">
              <h2 className="text-2xl font-bold mb-4 text-indigo-400">Analysis Results</h2>
              <AnalysisDisplay 
                result={analysisResult} 
                isLoading={isLoading} 
                error={analysisError} 
              />
            </div>
            <div className="mt-6">
              <button
                onClick={handleAnalyze}
                disabled={isLoading || !stream}
                className="w-full flex items-center justify-center gap-3 bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-70"
                aria-label="Analyze webcam feed"
              >
                {isLoading ? <LoaderIcon /> : <SparklesIcon />}
                {isLoading ? 'Analyzing...' : 'Analyze Frame'}
              </button>
            </div>
          </div>
        </div>
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>Disclaimer: This AI analysis is based on visual cues and is for informational purposes only. It does not make definitive judgments about identity or health.</p>
        </footer>
      </main>
    </div>
  );
}
