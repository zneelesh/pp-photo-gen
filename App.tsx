
import React, { useState, useRef, useCallback } from 'react';
import { AppState, ImageSource } from './types';
import { generatePassportPhotos } from './services/geminiService';
import WebcamCapture from './components/WebcamCapture';
import ResultDisplay from './components/ResultDisplay';
import Loader from './components/Loader';
import { UploadIcon, WebcamIcon, ArrowUturnLeftIcon } from './components/icons';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [imageSource, setImageSource] = useState<ImageSource | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setImageSource({ dataUrl, mimeType: file.type });
        setAppState(AppState.PREVIEW);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleWebcamCapture = (dataUrl: string) => {
    setImageSource({ dataUrl, mimeType: 'image/jpeg' });
    setAppState(AppState.PREVIEW);
  };

  const handleGenerate = async () => {
    if (!imageSource) return;
    setAppState(AppState.GENERATING);
    setError(null);
    try {
      const result = await generatePassportPhotos(imageSource.dataUrl, imageSource.mimeType);
      setGeneratedImage(result);
      setAppState(AppState.RESULT);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setAppState(AppState.ERROR);
    }
  };

  const reset = () => {
    setAppState(AppState.IDLE);
    setImageSource(null);
    setGeneratedImage(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.IDLE:
        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-base-content mb-2">Create Your Passport Photos</h2>
            <p className="text-base-content-secondary mb-8">Upload a photo or use your webcam to start.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary"
              >
                <UploadIcon />
                Upload Image
              </button>
              <button
                onClick={() => setAppState(AppState.WEBCAM)}
                className="btn-secondary"
              >
                <WebcamIcon />
                Use Webcam
              </button>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/png, image/jpeg, image/webp"
            />
          </div>
        );
      case AppState.WEBCAM:
        return <WebcamCapture onCapture={handleWebcamCapture} onCancel={() => setAppState(AppState.IDLE)} />;
      case AppState.PREVIEW:
        return (
          imageSource && (
            <div className="text-center w-full max-w-md">
              <h2 className="text-2xl font-bold text-base-content mb-4">Image Preview</h2>
              <img src={imageSource.dataUrl} alt="Preview" className="rounded-lg shadow-lg mx-auto mb-6 w-full object-contain max-h-96" />
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button onClick={reset} className="btn-secondary">
                  <ArrowUturnLeftIcon />
                  Choose Different Image
                </button>
                <button onClick={handleGenerate} className="btn-primary">
                  Generate Passport Photos
                </button>
              </div>
            </div>
          )
        );
      case AppState.GENERATING:
        return <Loader />;
      case AppState.RESULT:
        return generatedImage && <ResultDisplay imageDataUrl={generatedImage} onReset={reset} />;
      case AppState.ERROR:
        return (
          <div className="text-center text-red-500 bg-red-100 p-6 rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Generation Failed</h2>
            <p className="mb-6">{error}</p>
            <button onClick={reset} className="btn-primary">
              Try Again
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-base-200 text-base-content flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary pb-2">
            AI Passport Photo Generator
          </h1>
          <p className="text-lg text-base-content-secondary">Get print-ready US passport photos in seconds.</p>
        </header>
        <div className="bg-base-100 rounded-2xl shadow-xl p-8 flex items-center justify-center min-h-[400px]">
          {renderContent()}
        </div>
        <footer className="text-center mt-8 text-base-content-secondary text-sm">
            <p>Powered by Google Gemini. Generated images are for convenience and should be checked against official requirements.</p>
        </footer>
      </div>
      <style>{`
        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background-image: linear-gradient(to right, #4f46e5, #7c3aed);
          color: white;
          font-weight: 600;
          border-radius: 0.5rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 10px rgba(0, 0, 0, 0.1);
        }
        .btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background-color: #e5e7eb;
          color: #1f2937;
          font-weight: 600;
          border-radius: 0.5rem;
          border: 1px solid #d1d5db;
          transition: background-color 0.3s ease;
        }
        .btn-secondary:hover {
          background-color: #d1d5db;
        }
      `}</style>
    </main>
  );
};

export default App;
