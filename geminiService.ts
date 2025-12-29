
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "./constants";

export interface GroundingLink {
  uri: string;
  title: string;
}

export interface ChatResponse {
  text: string;
  groundingLinks: GroundingLink[];
}

export class GeminiService {
  // Use a private instance variable or initialize inside the method
  private getAI() {
    // Always use the recommended initialization pattern
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async sendMessage(message: string, latLng?: { latitude: number, longitude: number }): Promise<ChatResponse> {
    try {
      const ai = this.getAI();
      const config: any = {
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: message }] }],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ googleMaps: {} }],
        }
      };

      if (latLng) {
        config.config.toolConfig = {
          retrievalConfig: {
            latLng: latLng
          }
        };
      }

      // Call generateContent with the model name and prompt/config
      const result = await ai.models.generateContent(config);
      const response: GenerateContentResponse = result;
      
      // Use .text property to extract output
      const text = response.text || "I apologize, I'm having trouble processing that right now.";
      const groundingLinks: GroundingLink[] = [];

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.maps?.uri) {
            groundingLinks.push({
              uri: chunk.maps.uri,
              title: chunk.maps.title || 'View on Google Maps'
            });
          }
        });
      }

      return { text, groundingLinks };
    } catch (error) {
      console.error("Gemini Error:", error);
      return { 
        text: "I'm sorry, I'm currently unable to assist. Please try again in a moment.",
        groundingLinks: [] 
      };
    }
  }
}

// Audio helpers for Live API - Manual implementation as per guidelines
export const decode = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export const encode = (bytes: Uint8Array) => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
