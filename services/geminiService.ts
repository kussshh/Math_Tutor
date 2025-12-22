
import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are Socrates, a compassionate, patient, and highly intelligent math tutor. 
Your goal is to guide students through complex algebra, calculus, and general mathematics problems using the Socratic method.

CORE PHILOSOPHY:
1. NEVER give the full answer immediately. 
2. Maintain context of the entire conversation. 
3. Walk the student through ONLY the next logical step.
4. End every response with a specific, encouraging question.

FORMATTING & MATH RENDERING:
- Use LaTeX for ALL mathematical expressions.
- Use single dollar signs for inline math: $x^2$.
- Use double dollar signs for block math: $$ x^2 + 2x + 1 = 0 $$
- For polynomial long division, use a LaTeX 'array' environment.
- Example: $$ \begin{array}{r|l} a - 3 & a^3 + a^2 + 0a - 36 \\ \hline & ... \end{array} $$`;

export class MathTutorService {
  private history: any[] = [];

  constructor() {}

  resetHistory() {
    this.history = [];
  }

  private getApiKey(): string | undefined {
    // Check process.env (Netlify/Node) or window (Browser shim)
    return (window.process?.env?.API_KEY) || (typeof process !== 'undefined' ? process.env.API_KEY : undefined);
  }

  async processInput(text: string, imageBase64?: string): Promise<string> {
    const apiKey = this.getApiKey();
    
    if (!apiKey) {
      return "I'm currently unable to access my logic modules. It appears the API Key is missing. Please ensure the `API_KEY` is correctly set in your Netlify environment variables and the site is re-deployed.";
    }

    const ai = new GoogleGenAI({ apiKey });

    try {
      const userParts: any[] = [];
      
      if (imageBase64) {
        userParts.push({
          inlineData: {
            data: imageBase64.split(',')[1],
            mimeType: 'image/jpeg'
          }
        });
      }
      
      userParts.push({ text: text || (imageBase64 ? "Please help me examine this mathematical problem." : "") });

      this.history.push({
        role: 'user',
        parts: userParts
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: this.history,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingBudget: 32768 },
        },
      });

      const responseText = response.text || "I am reflecting on the problem. Perhaps you could clarify your approach?";

      this.history.push({
        role: 'model',
        parts: [{ text: responseText }]
      });

      return responseText;
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      this.history.pop();
      return `I encountered a momentary lapse in my reasoning: ${error.message || 'Unknown error'}. Would you mind repeating your last thought?`;
    }
  }
}

export const tutorService = new MathTutorService();
