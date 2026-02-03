
import { GoogleGenAI } from "@google/genai";
import { BusinessLead } from "../types";

const getAI = () => {
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key is missing. Please set GEMINI_API_KEY in your environment.");
  }
  return new GoogleGenAI({ apiKey });
};

export const findLeads = async (
  service: string,
  location: string,
  userLocation?: { lat: number; lng: number }
): Promise<{ text: string; leads: BusinessLead[]; sources: any[] }> => {
  const prompt = `
    I am a freelance professional offering ${service} services. 
    Please find me high-potential business leads in or near ${location}.
    For each business, explain why they might need ${service} services and provide their details.
    
    Structure the response clearly. 
    Use the Google Maps tool to ensure the businesses are real and current.
  `;

  const config: any = {
    tools: [{ googleMaps: {} }],
  };

  // Add user location for better grounding if available
  if (userLocation) {
    config.toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: userLocation.lat,
          longitude: userLocation.lng,
        },
      },
    };
  }

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: config,
    });

    const text = response.text || "No detailed analysis provided.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Parse the response text and chunks to create lead objects
    // In a real scenario, we'd use responseSchema, but maps grounding doesn't support it.
    // So we synthesize lead objects from grounding chunks and the text.
    const leads: BusinessLead[] = chunks
      .filter((chunk: any) => chunk.maps)
      .map((chunk: any, index: number) => ({
        id: `lead-${index}`,
        name: chunk.maps.title,
        address: "Refer to Maps link",
        mapsUrl: chunk.maps.uri,
        summary: `Found via Google Maps: ${chunk.maps.title}`,
        potentialNeed: `Identified as a candidate for ${service} based on industry and location.`,
      }));

    return {
      text,
      leads,
      sources: chunks,
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
