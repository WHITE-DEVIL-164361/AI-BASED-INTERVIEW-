
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { INTERVIEWER_SYSTEM_INSTRUCTION, EVALUATION_SYSTEM_INSTRUCTION } from "../constants";

// Correctly initialize with named parameter and direct process.env.API_KEY
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateInterviewQuestions = async (profile: any) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a set of 5 initial interview questions for a ${profile.role} (${profile.type}) with skills: ${JSON.stringify(profile.details)}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            category: { type: Type.STRING }
          },
          required: ["question", "category"]
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateEvaluationReport = async (transcript: string, behavioralLogs: any[]) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Evaluate this interview transcript and behavioral data:\n\nTranscript: ${transcript}\nBehavioral Logs: ${JSON.stringify(behavioralLogs)}`,
    config: {
      systemInstruction: EVALUATION_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          communication: { type: Type.NUMBER },
          technical: { type: Type.NUMBER },
          confidence: { type: Type.NUMBER },
          integrity: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          recommendation: { type: Type.STRING }
        },
        required: ["communication", "technical", "confidence", "integrity", "summary", "recommendation"]
      }
    }
  });
  return JSON.parse(response.text);
};

// Audio Encoding Helpers
export function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function encodeUint8(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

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

export function createPcmBlob(data: Float32Array): any {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encodeUint8(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}
