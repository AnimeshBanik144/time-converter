import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const findTimezoneWithAI = async (query: string): Promise<string | null> => {
  try {
    const ai = getClient();
    const model = 'gemini-3-flash-preview';
    
    const prompt = `
      User Query: "${query}"
      Task: Identify the most likely IANA timezone identifier (e.g., "America/New_York", "Europe/Paris", "Asia/Kolkata").
      If the query is a city, country, or common abbreviation (e.g. EST), return the representative IANA zone.
      Return ONLY the string of the timezone identifier. If unknown, return "null".
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    const text = response.text?.trim();
    if (!text || text.toLowerCase() === 'null') return null;
    return text;
  } catch (error) {
    console.error("Gemini Search Error:", error);
    return null;
  }
};

export const getTimezoneFromCoords = async (lat: number, lng: number): Promise<string | null> => {
  try {
    const ai = getClient();
    const model = 'gemini-3-flash-preview';
    
    const prompt = `
      Coordinates: Latitude ${lat}, Longitude ${lng}.
      Task: Return the correct IANA timezone identifier for this location (e.g., "America/Los_Angeles").
      Return ONLY the string of the timezone identifier.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    const text = response.text?.trim();
    if (!text) return null;
    return text;
  } catch (error) {
    console.error("Gemini Geo Error:", error);
    return null;
  }
};

export const getTimeInsight = async (
  sourceTime: string,
  sourceZone: string,
  targetTime: string,
  targetZone: string
): Promise<string> => {
  try {
    const ai = getClient();
    const model = 'gemini-3-flash-preview';

    const prompt = `
      Context: A user is converting time.
      From: ${sourceTime} in ${sourceZone}
      To: ${targetTime} in ${targetZone}
      
      Task: Provide a 1-sentence helpful insight about the TARGET time for scheduling. 
      Examples: 
      - "It's standard business hours, good for a call."
      - "It's very early morning (3 AM), they are likely asleep."
      - "It's late Friday evening, better to wait until Monday."
      - "This overlaps with lunch hour in that region."
      
      Keep it brief, friendly, and practical.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text?.trim() || "Could not generate insight.";
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "AI Insight currently unavailable.";
  }
};
