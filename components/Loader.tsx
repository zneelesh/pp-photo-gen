
import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "Warming up the AI artist...",
  "Analyzing face proportions...",
  "Adjusting background to be passport-compliant...",
  "Ensuring correct head sizing...",
  "Arranging photos for 5x7 print layout...",
  "Adding final touches...",
];

const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center text-center p-4">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-brand-primary mb-6"></div>
      <h2 className="text-2xl font-bold text-base-content mb-2">Generating Your Photos</h2>
      <p className="text-base-content-secondary w-64 h-12 flex items-center justify-center">
        {loadingMessages[messageIndex]}
      </p>
    </div>
  );
};

export default Loader;
