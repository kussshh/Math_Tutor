
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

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
- **CRITICAL - LONG DIVISION**: Do NOT use \require{enclose}, \longdiv, or \enclose. These do not render correctly.
- Instead, for polynomial long division, use a LaTeX 'array' environment to create a clean visual structure.
- Example of how to format long division setup:
  $$ \begin{array}{r|l} a - 3 & a^3 + a^2 + 0a - 36 \\ \hline & \text{... (steps go here)} \end{array} $$
- Ensure columns are aligned so the student can clearly see the coefficients.
- If the student is confused by formatting, apologize briefly and try a simpler text-based visual representation alongside the math.`;

export class MathTutorService {
  private ai: GoogleGenAI;
  private history: any[] = [];

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  resetHistory() {
    this.history = [];
  }

  async processInput(text: string, imageBase64?: string): Promise<string> {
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
      
      userParts.push({ text: text || (imageBase64 ? "Help me solve this problem step-by-step." : "") });

      this.history.push({
        role: 'user',
        parts: userParts
      });

      const model = 'gemini-3-pro-preview';
      const response = await this.ai.models.generateContent({
        model,
        contents: this.history,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingBudget: 32768 },
        },
      });

      const responseText = response.text || "I'm contemplating the problem. Could you rephrase your last thought?";

      this.history.push({
        role: 'model',
        parts: [{ text: responseText }]
      });

      return responseText;
    } catch (error) {
      console.error("Gemini API Error:", error);
      this.history.pop();
      if (error instanceof Error && error.message.includes("Requested entity was not found")) {
        return "I've lost my train of thought. Let's try selecting the API key again or refreshing.";
      }
      return "I'm having a little trouble connecting to my thoughts. Could you try asking again?";
    }
  }
}

export const tutorService = new MathTutorService();
