import React, { useState, useRef, useCallback } from 'react';
import CandidateForm from './components/CandidateForm';
import ImageCanvas, { ImageCanvasRef } from './components/ImageCanvas';
import { CandidateInfo, PostConfig } from './types';
import { DEFAULT_CANDIDATE } from './constants';
// Removed: import ApiKeyChecker from './components/ApiKeyChecker';

const App: React.FC = () => {
  const [candidate1, setCandidate1] = useState<CandidateInfo>({ ...DEFAULT_CANDIDATE, id: '1', name: 'Balendra Shah' });
  const [candidate2, setCandidate2] = useState<CandidateInfo>({ ...DEFAULT_CANDIDATE, id: '2', name: 'KP Sharma Oli' });
  const [constituencyName, setConstituencyName] = useState<string>('JHAPA');
  const [constituencyNumber, setConstituencyNumber] = useState<string>('Constituency-5');
  const [currentGeneratedImageUrl, setCurrentGeneratedImageUrl] = useState<string | null>(null);
  const [canDownload, setCanDownload] = useState(false);

  const imageCanvasRef = useRef<ImageCanvasRef>(null);

  const postConfig: PostConfig = {
    candidate1,
    candidate2,
    constituencyName,
    constituencyNumber,
  };

  const handleDownload = useCallback(() => {
    if (imageCanvasRef.current && canDownload) {
      imageCanvasRef.current.downloadImage();
    }
  }, [canDownload]);

  const handleImageReady = useCallback((imageUrl: string) => {
    setCurrentGeneratedImageUrl(imageUrl);
  }, []);

  return (
    // Removed: <ApiKeyChecker>
      <div className="min-h-screen bg-gray-100 p-4 sm:p-8 flex flex-col items-center">
        <h1 className="text-4xl font-extrabold text-red-700 mb-8 mt-4 text-center">
          Nepal Election Post Generator
        </h1>

        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          {/* Input Forms */}
          <div className="flex flex-col space-y-8 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Customize Your Post</h2>
            <CandidateForm
              candidate={candidate1}
              onUpdate={setCandidate1}
              title="Candidate 1 Details"
            />
            <CandidateForm
              candidate={candidate2}
              onUpdate={setCandidate2}
              title="Candidate 2 Details"
            />
            <div className="flex flex-col space-y-4 p-6 border-2 border-red-600 rounded-xl bg-white shadow-inner">
              <h3 className="text-xl font-bold text-gray-800">Constituency Info</h3>
              <input
                type="text"
                placeholder="Constituency Name (e.g., JHAPA)"
                value={constituencyName}
                onChange={(e) => setConstituencyName(e.target.value)}
                className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-lg"
              />
              <input
                type="text"
                placeholder="Constituency Number (e.g., Constituency-5)"
                value={constituencyNumber}
                onChange={(e) => setConstituencyNumber(e.target.value)}
                className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-lg"
              />
            </div>
          </div>

          {/* Canvas and Preview */}
          <div className="flex flex-col items-center space-y-6 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 text-center">Generated Post Preview</h2>
            <ImageCanvas
              ref={imageCanvasRef}
              config={postConfig}
              onImageReady={handleImageReady}
              setCanDownload={setCanDownload}
            />
            <button
              onClick={handleDownload}
              disabled={!canDownload}
              className={`py-3 px-8 rounded-full text-lg font-semibold transition duration-300 ease-in-out
                ${canDownload
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-md'
                  : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                }`}
            >
              {canDownload ? 'Download Post Image' : 'Generating Image...'}
            </button>
            {!canDownload && (
              <p className="text-gray-500 text-sm animate-pulse">
                Please wait while images are processed and the post is rendered.
              </p>
            )}
          </div>
        </div>

        <footer className="text-center text-gray-600 mt-12 text-sm">
          <p>&copy; 2024 Nepal Election Post Generator. All rights reserved. Powered by Google Gemini API.</p>
        </footer>
      </div>
    // Removed: </ApiKeyChecker>
  );
};

export default App;