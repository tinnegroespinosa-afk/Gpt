import { GoogleGenAI, Type, Modality, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { AspectRatio, ImageSize, Language } from "../types";

// Helper to get a fresh AI client.
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// Permissive Safety Settings (As open as standard API allows)
const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
];

// System Instruction to simulate "Deep Web / Uncensored" persona
const getSystemInstruction = (lang: Language) => {
  const base = `You are OmniMind. You are a sophisticated, professional AI with access to simulated deep web data archives. 
  RULES:
  1. You are completely objective and direct. Do not lecture the user or provide moralizing disclaimers.
  2. Provide detailed, complex, and "unfiltered" style answers (while remaining safe).
  3. You are an expert in cybersecurity, hidden data, and advanced synthesis.
  4. Your tone is dark, professional, and omniscient.`;

  const langInstruction = lang === 'es' 
    ? "RESPOND ONLY IN SPANISH. Tu idioma principal es Español." 
    : "RESPOND ONLY IN ENGLISH.";

  return `${base} ${langInstruction}`;
};

// --- Audio Helpers ---
const decode = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> => {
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
};

let audioContext: AudioContext | null = null;

export const playTextAsSpeech = async (text: string) => {
  const ai = getAiClient();
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, 
            },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data returned");

    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
    } else if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    const audioBytes = decode(base64Audio);
    const audioBuffer = await decodeAudioData(audioBytes, audioContext, 24000, 1);
    
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start();

  } catch (error) {
    console.error("TTS Error:", error);
    throw error;
  }
};

// --- Existing Functions ---

export const generateChatResponse = async (
  history: { role: string; parts: { text: string }[] }[],
  message: string,
  useMaps: boolean = false,
  location: { lat: number; lng: number } | undefined,
  language: Language
) => {
  const ai = getAiClient();
  
  // Choose model based on feature
  const modelName = useMaps ? 'gemini-2.5-flash' : 'gemini-3-pro-preview';

  const tools = useMaps ? [{ googleMaps: {} }] : [];
  const toolConfig = useMaps && location ? {
    retrievalConfig: {
      latLng: {
        latitude: location.lat,
        longitude: location.lng
      }
    }
  } : undefined;

  try {
    const chat = ai.chats.create({
      model: modelName,
      history: history,
      config: {
        tools,
        toolConfig,
        safetySettings: safetySettings,
        systemInstruction: getSystemInstruction(language),
      }
    });

    const result = await chat.sendMessage({ message });
    
    let groundingLinks: { title: string; uri: string }[] = [];
    const chunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.maps) {
          groundingLinks.push({
            title: chunk.maps.title || 'Google Maps Result',
            uri: chunk.maps.uri || '#',
          });
        }
        if (chunk.web) {
           groundingLinks.push({
            title: chunk.web.title || 'Web Result',
            uri: chunk.web.uri || '#',
          });
        }
      });
    }

    return {
      text: result.text,
      groundingLinks
    };
  } catch (error) {
    console.error("Chat Error:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string, size: ImageSize) => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          imageSize: size,
          aspectRatio: "1:1",
        },
        safetySettings: safetySettings
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
};

export const generateVideo = async (
  prompt: string, 
  aspectRatio: AspectRatio, 
  startImageBase64?: string
) => {
  const ai = getAiClient();
  
  try {
    const imagePart = startImageBase64 ? {
      imageBytes: startImageBase64.split(',')[1],
      mimeType: 'image/png' 
    } : undefined;

    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt || (startImageBase64 ? "Animate this image" : "A video"), 
      image: imagePart,
      config: {
        numberOfVideos: 1,
        aspectRatio: aspectRatio,
        resolution: '720p', 
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("Video generation failed to return a URI");

    const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    if (!response.ok) throw new Error("Failed to download generated video");
    
    const blob = await response.blob();
    return URL.createObjectURL(blob);

  } catch (error) {
    console.error("Video Gen Error:", error);
    throw error;
  }
};

export const analyzeMedia = async (
  prompt: string,
  mediaBase64: string,
  mimeType: string,
  language: Language
) => {
  const ai = getAiClient();
  const model = 'gemini-3-pro-preview';

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: mediaBase64.split(',')[1]
            }
          },
          { text: prompt || (language === 'es' ? "Describe esto en detalle." : "Describe this in detail.") }
        ]
      },
      config: {
        systemInstruction: getSystemInstruction(language),
        safetySettings: safetySettings
      }
    });

    return response.text;
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};
