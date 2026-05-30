console.log("Starting simple test...");
import { GoogleGenAI } from '@google/genai';
const apiKey = process.env.GEMINI_API_KEY;
console.log("API Key exists:", !!apiKey);
const ai = new GoogleGenAI({ apiKey });
console.log("AI client initialized successfully.");
