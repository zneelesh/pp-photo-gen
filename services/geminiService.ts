
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function generatePassportPhotos(base64ImageData: string, mimeType: string): Promise<string> {
  // Extract base64 data from data URL
  const base64Data = base64ImageData.split(',')[1];
  if (!base64Data) {
      throw new Error("Invalid image data URL provided.");
  }

  const imagePart = {
    inlineData: {
      data: base64Data,
      mimeType: mimeType,
    },
  };

  const textPart = {
    text: `Using the provided image of a person, generate a new single image file with a 5x7 inch aspect ratio. On this 5x7 canvas, place four identical, US passport-sized photos (2x2 inches each) of the person. For each of these four photos, strictly adhere to US passport photo requirements: the background must be plain white or off-white, the person should have a neutral facial expression, be directly facing the camera, and the head must be centered and sized correctly (head height between 1 and 1 3/8 inches from chin to top of head). Fill all remaining space on the 5x7 canvas with solid white color to complete the print-ready image.`
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        // The Gemini API for this model sometimes returns jpeg and sometimes png
        const responseMimeType = part.inlineData.mimeType || 'image/jpeg';
        return `data:${responseMimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error('No image was generated. The model may have refused the request.');

  } catch (error) {
    console.error("Error generating passport photos:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate photo: ${error.message}`);
    }
    throw new Error('An unexpected error occurred while communicating with the API.');
  }
}
