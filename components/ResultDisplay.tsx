
import React from 'react';
import { DownloadIcon, ArrowPathIcon } from './icons';

interface ResultDisplayProps {
  imageDataUrl: string;
  onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ imageDataUrl, onReset }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageDataUrl;
    link.download = 'passport_photos.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="text-center w-full">
      <h2 className="text-2xl font-bold text-base-content mb-4">Your Photos are Ready!</h2>
      <p className="text-base-content-secondary mb-6">This is a 5x7 inch print-ready image.</p>
      <div className="flex justify-center mb-8">
        <img 
          src={imageDataUrl} 
          alt="Generated passport photos" 
          className="rounded-lg shadow-2xl max-w-full h-auto"
          style={{ width: '350px', height: '490px' }} // 5x7 aspect ratio
        />
      </div>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button onClick={onReset} className="btn-secondary">
          <ArrowPathIcon />
          Start Over
        </button>
        <button onClick={handleDownload} className="btn-primary">
          <DownloadIcon />
          Download Image
        </button>
      </div>
    </div>
  );
};

export default ResultDisplay;
