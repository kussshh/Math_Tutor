export class MathTutorService {
  private history: any[] = [];

  constructor() {}

  resetHistory() {
    this.history = [];
  }

  async processInput(text: string, imageBase64?: string): Promise<string> {
    try {
      const userParts: any[] = [];
      
      if (imageBase64) {
        // Extract base64 data correctly
        const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        userParts.push({
          inlineData: {
            data: base64Data,
            mimeType: 'image/jpeg'
          }
        });
      }
      
      const promptText = text || (imageBase64 ? "I've uploaded a photo of a math problem. Can you help me work through it?" : "I'm ready to learn.");
      userParts.push({ text: promptText });

      const currentTurn = { role: 'user', parts: userParts };
      const contents = [...this.history, currentTurn];

      // Call Netlify Function instead of direct SDK
      const response = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contents }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();
      const responseText = data.text;

      // Add only successful turns to history
      this.history.push(currentTurn);
      this.history.push({ role: 'model', parts: [{ text: responseText }] });

      return responseText;
    } catch (error: any) {
      console.error("API Error:", error);
      return `I seem to have lost my train of thought. ${error.message || 'The connection was interrupted'}. Would you mind repeating that?`;
    }
  }
}

// Remove unnecessary import since we don't use SDK directly anymore
// import { GoogleGenAI } from "@google/genai"; -> We will handle this by replacing the top of the file separately or just ignore unused import for now.
export const tutorService = new MathTutorService();