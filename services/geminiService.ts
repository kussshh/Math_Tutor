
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
- Ensure all text is compassionate and encouraging.`;

export class MathTutorService {
  private history: any[] = [];

  constructor() {}

  resetHistory() {
    this.history = [];
  }

  async processInput(text: string, imageBase64?: string): Promise<string> {
    // Always initialize a new instance to ensure the most current environment state
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

    try {
      const userParts: any[] = [];
      
      if (imageBase64) {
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

      // Add user turn to local history
      const userTurn = { role: 'user', parts: userParts };
      const conversationHistory = [...this.history, userTurn];

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: conversationHistory,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingBudget: 24000 },
        },
      });

      const responseText = response.text || "I am reflecting on the problem. Perhaps you could clarify your approach?";

      // Update history with the confirmed turn
      this.history.push(userTurn);
      this.history.push({ role: 'model', parts: [{ text: responseText }] });

      return responseText;
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return `I encountered a momentary lapse in my reasoning: ${error.message || 'Unexpected disruption'}. Would you mind sharing your last thought again?`;
    }
  }
}

export const tutorService = new MathTutorService();
