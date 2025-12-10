import { useState, useRef, useEffect } from 'react';
import { useWebcam } from './useWebcam';
import { WebcamView } from './components/WebcamView';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { PermissionsGate } from './components/PermissionsGate';
import { analyzeImage } from './geminiService';
import type { AnalysisResult } from './types.ts';
import './App.css';

function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { stream, error, requestPermissions } = useWebcam({ video: true, audio: false });
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Auto-request permissions on mount
  useEffect(() => {
    if (!stream) {
      requestPermissions();
    }
  }, [stream, requestPermissions]);

  // Cleanup stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const captureFrame = (): string | null => {
    if (!videoRef.current || !canvasRef.current) {
      return null;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) {
      return null;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    return canvas.toDataURL('image/jpeg', 0.8).split(',')[1]; // Remove data:image/jpeg;base64, prefix
  };

  const handleAnalyze = async () => {
    const base64Image = captureFrame();
    if (!base64Image) {
      setAnalysisError('Failed to capture frame from webcam.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const result = await analyzeImage(base64Image);
      setAnalysisResult(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze image.';
      setAnalysisError(errorMessage);
      setAnalysisResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-indigo-400 mb-2">Persona Analyzer AI</h1>
          <p className="text-gray-400">Real-time webcam analysis using Google Gemini</p>
        </header>

        <PermissionsGate hasStream={!!stream} error={error} onRequest={requestPermissions}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Webcam View */}
            <div className="bg-gray-900 rounded-xl p-6 shadow-2xl">
              <div className="mb-4 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-200">Webcam Feed</h2>
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !stream}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-2 px-6 rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Analyze Frame'}
                </button>
              </div>
              <WebcamView stream={stream} videoRef={videoRef} />
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Analysis Display */}
            <div className="bg-gray-900 rounded-xl p-6 shadow-2xl">
              <h2 className="text-xl font-semibold text-gray-200 mb-4">Analysis Results</h2>
              <AnalysisDisplay
                result={analysisResult}
                isLoading={isAnalyzing}
                error={analysisError}
              />
            </div>
          </div>
        </PermissionsGate>
      </div>
    </div>
  );
}

export default App;
