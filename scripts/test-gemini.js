import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is not defined.");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function test() {
  console.log("Calling Gemini API with gemini-3.1-flash-lite...");
  const start = Date.now();
  try {
    const res = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: 'Hello, write a 1 line poem about open source.'
    });
    console.log(`Success! Response received in ${Date.now() - start}ms:`);
    console.log(res.text);
  } catch (err) {
    console.error(`Error in ${Date.now() - start}ms:`, err);
    if (err.status) console.error("Status:", err.status);
    if (err.message) console.error("Message:", err.message);
  }
}

test();
