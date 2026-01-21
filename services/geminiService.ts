import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { encode } from '../utils/base64Utils'; // Assuming encode is needed, though split(',')[1] is more direct

/**
 * Removes the background from an image using the Gemini API.
 * This function is designed to handle base64 encoded image data.
 * @param base64Image The base64 encoded string of the image.
 * @param mimeType The MIME type of the image (e.g., 'image/png', 'image/jpeg').
 * @returns A Promise that resolves with the base64 encoded string of the image with the background removed,
 *          or null if the process fails or no image part is found.
 */
export async function removeImageBackground(base64Image: string, mimeType: string): Promise<string | null> {
  // Always create a new GoogleGenAI instance right before an API call
  // to ensure it uses the most up-to-date API key from the dialog.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const prompt = 'Remove the background from this image. Return only the image with a transparent background.';
    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: base64Image.split(',')[1], // Split to get only the base64 data part
      },
    };

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Using an image-specific model
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        // No responseMimeType or responseSchema for image models
      },
    });

    // Iterate through all parts to find the image part
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return part.inlineData.data; // This should be the base64 of the processed image
      }
    }

    console.warn('Gemini API did not return an image part after background removal.');
    return null;
  } catch (error: any) {
    console.error('Error removing image background with Gemini API:', error);
    if (error.message?.includes("Requested entity was not found.")) {
      // Removed logic to call window.aistudio.openSelectKey()
      // Changed the error message to be less prescriptive
      throw new Error("Gemini API key is invalid or not properly configured for this service.");
    }
    throw error; // Re-throw other errors
  }
}