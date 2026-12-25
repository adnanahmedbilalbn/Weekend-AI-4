import { GoogleGenerativeAI } from '@google/generative-ai';
import { ROAST_SYSTEM_PROMPT, buildRoastUserPrompt } from '../prompts/roast.prompt.js';
import { parseRoastJson } from '../utils/parse-roast.js';
import type { ParsedRoastResponse } from '../utils/parse-roast.js';

export async function roastWithGemini(pitch: string, stage: string): Promise<ParsedRoastResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    systemInstruction: ROAST_SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.8,
    },
  });

  const result = await model.generateContent(buildRoastUserPrompt(pitch, stage));
  const text = result.response.text();

  if (!text) {
    throw new Error('Gemini returned an empty response');
  }

  return parseRoastJson(text);
}
