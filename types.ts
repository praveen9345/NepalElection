import React from 'react';

export interface CandidateInfo {
  id: string;
  name: string;
  photoBase64: string | null;
  photoMimeType: string | null;
  processedPhotoBase64: string | null;
  processedPhotoMimeType: string | null;
  logoBase64: string | null;
  logoMimeType: string | null;
}

export interface PostConfig {
  candidate1: CandidateInfo;
  candidate2: CandidateInfo;
  constituencyName: string;
  constituencyNumber: string;
}

// Removed: export interface ApiKeyCheckerProps {
//   children: React.ReactNode;
// }

// Removed: Define the AIStudio interface directly within the global scope.
// Removed: declare global {
// Removed:   interface Window {
// Removed:     aistudio: {
// Removed:       hasSelectedApiKey: () => Promise<boolean>;
// Removed:       openSelectKey: () => Promise<void>;
// Removed:     };
// Removed:   }
// Removed: }

// Ensures this file is treated as a module, preventing global declaration conflicts.
export {};