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

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { contents } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Server configuration error: Missing API Key" }), { 
        status: 500,
        headers: { "Content-Type": "application/json" } 
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    // Use the model that worked for the user: gemini-flash-latest
    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    const responseText = response.text || "I am pondering this problem. Could you share your perspective on the first step?";

    return new Response(JSON.stringify({ text: responseText }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return new Response(JSON.stringify({ 
      error: error.message || 'The connection was interrupted',
      details: error
    }), { 
      status: 500,
      headers: { "Content-Type": "application/json" } 
    });
  }
};
