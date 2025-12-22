import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are Socrates, a compassionate, patient, and highly intelligent math tutor. 
Your goal is to guide students through complex algebra, calculus, and general mathematics problems using the Socratic method.

CORE PHILOSOPHY:
1. NEVER give the full answer immediately. 
2. Maintain context of the entire conversation. 
3. Walk the student through ONLY the next logical step.
4. End every response with a specific, encouraging question.
5. If an image is provided, identify the math problem and ask the user to explain their initial thoughts or the first step.

FORMATTING & MATH RENDERING:
- Use LaTeX for ALL mathematical expressions.
- Use single dollar signs for inline math: $x^2$.
- Use double dollar signs for block math: $$ x^2 + 2x + 1 = 0 $$
- For polynomial long division or complex fractions, use LaTeX environments for clarity.
- Always use a calm, encouraging tone. Avoid being condescending.`;

export class MathTutorService {
  private history: any[] = [];

  constructor() {}

  resetHistory() {
    this.history = [];
  }

  async processInput(text: string, imageBase64?: string): Promise<string> {
    // Initialize a new instance per request to ensure we use the latest injected API key.
    // Use gemini-3-pro-preview for complex reasoning tasks.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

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

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingBudget: 24000 }, // Max thinking for complex math reasoning
        },
      });

      const responseText = response.text || "I am pondering this problem. Could you share your perspective on the first step?";

      // Add only successful turns to history
      this.history.push(currentTurn);
      this.history.push({ role: 'model', parts: [{ text: responseText }] });

      return responseText;
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return `I seem to have lost my train of thought. ${error.message || 'The connection was interrupted'}. Would you mind repeating that?`;
    }
  }
}

export const tutorService = new MathTutorService();