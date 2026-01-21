import { CandidateInfo } from './types';

export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 1350; // Changed to 1350 for a vertical image size

export const DEFAULT_CANDIDATE: CandidateInfo = {
  id: '',
  name: '',
  photoBase64: null,
  photoMimeType: null,
  processedPhotoBase64: null,
  processedPhotoMimeType: null,
  logoBase64: null,
  logoMimeType: null,
};

export const NEPAL_ELECTION_TITLE = 'महा-भिडन्त'; // Corrected Nepali word

// Nepal Flag Colors
export const NEPAL_FLAG_CRIMSON_COLOR = '#DC143C'; // Crimson from Nepal flag
export const NEPAL_FLAG_BLUE_COLOR = '#003893';    // Dark Powder Blue from Nepal flag
export const NEPAL_FLAG_WHITE_COLOR = '#FFFFFF';   // White from Nepal flag (implicitly used as '#FFFFFF')

// App Logo
// This is a placeholder for a 1x1 transparent PNG to prevent image loading errors.
// Please replace this with the actual base64 string of your 'Open Mic Dialogues' logo.
export const APP_LOGO_BASE64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=' ;
export const APP_LOGO_WIDTH_RATIO = 0.25; // 25% of canvas width
export const APP_LOGO_TOP_MARGIN_RATIO = 0.02; // 2% of canvas height
export const APP_LOGO_LEFT_MARGIN_RATIO = 0.03; // 3% of canvas width