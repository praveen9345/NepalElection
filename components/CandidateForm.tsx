import React, { useState, useEffect, useCallback } from 'react';
import ImageUpload from './ImageUpload';
import { CandidateInfo } from '../types';
import { removeImageBackground } from '../services/geminiService'; // Re-added

interface CandidateFormProps {
  candidate: CandidateInfo;
  onUpdate: (candidate: CandidateInfo) => void;
  title: string;
}

const CandidateForm: React.FC<CandidateFormProps> = ({
  candidate,
  onUpdate,
  title,
}) => {
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false); // Re-added
  const [photoError, setPhotoError] = useState<string | null>(null); // Re-added

  const handlePhotoChange = useCallback(async (base64: string, mimeType: string) => {
    if (!base64) {
      onUpdate({ ...candidate, photoBase64: null, photoMimeType: null, processedPhotoBase64: null, processedPhotoMimeType: null });
      setPhotoError(null);
      return;
    }

    setPhotoError(null);
    setIsProcessingPhoto(true);

    // Update with original photo first
    onUpdate({ ...candidate, photoBase64: base64, photoMimeType: mimeType, processedPhotoBase64: null, processedPhotoMimeType: null });

    try {
      const processedBase64 = await removeImageBackground(base64, mimeType);
      if (processedBase64) {
        onUpdate({ ...candidate, photoBase64: base64, photoMimeType: mimeType, processedPhotoBase64: processedBase64, processedPhotoMimeType: mimeType });
      } else {
        setPhotoError('Failed to remove background. Using original image.');
        onUpdate({ ...candidate, photoBase64: base64, photoMimeType: mimeType, processedPhotoBase64: null, processedPhotoMimeType: null }); // Keep original if processing fails
      }
    } catch (error: any) {
      console.error('Error during background removal:', error);
      setPhotoError(error.message || 'An error occurred during background removal.');
      onUpdate({ ...candidate, photoBase64: base64, photoMimeType: mimeType, processedPhotoBase64: null, processedPhotoMimeType: null }); // Keep original if processing fails
    } finally {
      setIsProcessingPhoto(false);
    }
  }, [candidate, onUpdate]);

  const handleLogoChange = useCallback((base64: string, mimeType: string) => {
    onUpdate({ ...candidate, logoBase64: base64, logoMimeType: mimeType });
  }, [candidate, onUpdate]);

  const handleNameChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({ ...candidate, name: event.target.value });
  }, [candidate, onUpdate]);

  // Prefer processed photo for display if available
  const displayPhoto = candidate.processedPhotoBase64 || candidate.photoBase64;

  return (
    <div className="flex flex-col p-6 border-2 border-red-600 rounded-xl bg-white shadow-lg space-y-4">
      <h3 className="text-xl font-bold text-gray-800 mb-4">{title}</h3>
      <input
        type="text"
        placeholder="Candidate Name"
        value={candidate.name}
        onChange={handleNameChange}
        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-lg"
      />
      <ImageUpload
        label="Candidate Photo (Background removed automatically)"
        onImageChange={handlePhotoChange}
        currentImageBase64={displayPhoto}
        isLoading={isProcessingPhoto}
      />
      {photoError && <p className="text-red-500 text-sm mt-2">{photoError}</p>}
      <ImageUpload
        label="Party Logo"
        onImageChange={handleLogoChange}
        currentImageBase64={candidate.logoBase64}
        isLoading={false}
      />
    </div>
  );
};

export default CandidateForm;