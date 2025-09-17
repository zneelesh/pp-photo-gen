
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CaptureIcon, ArrowUturnLeftIcon } from './icons';

interface WebcamCaptureProps {
  onCapture: (dataUrl: string) => void;
  onCancel: () => void;
}

const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startWebcam = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
      }
    } catch (err) {
      console.error("Error accessing webcam:", err);
      setError("Could not access the webcam. Please check permissions and try again.");
    }
  }, []);

  const stopWebcam = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    startWebcam();
    return () => {
      stopWebcam();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startWebcam]);


  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
      stopWebcam();
    }
  };

  if (error) {
    return (
      <div className="text-center text-red-500">
        <p>{error}</p>
        <button onClick={onCancel} className="mt-4 btn-secondary">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      <h2 className="text-2xl font-bold text-base-content mb-4">Webcam Capture</h2>
      <div className="relative w-full max-w-2xl aspect-video bg-base-300 rounded-lg overflow-hidden shadow-lg mb-6">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
        <div className="absolute inset-0 border-8 border-base-100/50 rounded-lg" style={{ clipPath: 'polygon(0% 0%, 0% 100%, 25% 100%, 25% 25%, 75% 25%, 75% 75%, 25% 75%, 25% 100%, 100% 100%, 100% 0%)' }}></div>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button onClick={onCancel} className="btn-secondary">
          <ArrowUturnLeftIcon />
          Cancel
        </button>
        <button onClick={handleCapture} className="btn-primary">
          <CaptureIcon />
          Capture Photo
        </button>
      </div>
      <canvas ref={canvasRef} className="hidden"></canvas>
    </div>
  );
};

export default WebcamCapture;
