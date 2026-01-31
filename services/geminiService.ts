
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { Message } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async sendMessage(history: Message[], userInput: string) {
    const chat = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
      },
    });

    // Convert internal history format to Gemini format
    // Note: Gemini Chat uses 'user' and 'model' as roles.
    // We send history to maintain context.
    
    try {
      const response = await chat.sendMessage({
        message: userInput
      });

      const text = response.text || "عذراً، حدث خطأ في معالجة طلبك.";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      
      const sources = groundingChunks?.map((chunk: any) => ({
        title: chunk.web?.title || 'المصدر',
        uri: chunk.web?.uri || '#'
      })).filter((s: any) => s.uri !== '#') || [];

      return {
        text,
        sources
      };
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
