
import { GoogleGenAI, GenerateContentResponse, Content, Part } from "@google/genai";
import type { AIModel, ChatMessage } from '../types.ts';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function chatMessageToContent(msg: ChatMessage): Content {
  const parts: Part[] = [];
  if (msg.image) {
    const match = msg.image.match(/^data:(image\/.+);base64,(.*)$/);
    if (match) {
      const [, mimeType, base64Data] = match;
      parts.push({
        inlineData: {
          mimeType,
          data: base64Data,
        },
      });
    }
  }
  
  // Add text part only if there is content
  if (msg.content.trim()) {
    parts.push({ text: msg.content });
  }

  return {
    role: msg.role,
    parts,
  };
}

export async function getChatResponse(
  history: ChatMessage[],
  model: AIModel
): Promise<{ response: string }> {
  try {
    // Filter out any loading messages from history before sending to API
    const filteredHistory = history.filter(msg => !msg.isLoading);

    const contents: Content[] = filteredHistory.map(chatMessageToContent);
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: model.geminiModel,
        contents: contents,
        config: {
            systemInstruction: model.systemInstruction,
        }
    });

    const responseText = response.text;

    if (!responseText) {
      throw new Error("Received an empty response from the API.");
    }
    
    return { response: responseText };
  } catch (error) {
    console.error("Error fetching response from Gemini API:", error);
    throw new Error(`Failed to get response from AI: ${error instanceof Error ? error.message : String(error)}`);
  }
}