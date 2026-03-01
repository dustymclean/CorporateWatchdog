import { GoogleGenAI } from "@google/genai";
import { ControversyReport, GroundingMetadata } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchControversies = async (query: string): Promise<ControversyReport> => {
  try {
    const model = "gemini-2.5-flash";
    
    // Investigative journalist persona
    const systemInstruction = `
      You are an investigative corporate accountability researcher. 
      Your goal is to uncover significant public controversies, ethical violations, lawsuits, environmental damage, labor rights abuses (like child labor), and governance failures associated with the requested company or industry.
      
      Guidelines:
      1. Be objective, rigorous, and factual.
      2. If the user asks for a specific company (e.g., "Nestle"), detail their major historical and recent scandals.
      3. If the user asks a general question (e.g., "companies with child labor"), list prominent examples and their specific offenses.
      4. Structure the response using Markdown. Use "###" for Section Headers (e.g., "Human Rights", "Environmental Impact"). Use bullet points for specific incidents.
      5. Do not gloss over negative details; the user explicitly wants to find the "dirt" or risk factors.
      6. If no major controversies exist, state that clearly but mention any minor criticisms.
      7. Keep the tone professional and serious, like a due diligence report.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: `Investigate and report on public controversies regarding: ${query}`,
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }],
        // We do NOT use responseMimeType: application/json when using googleSearch
      },
    });

    const text = response.text || "No report generated.";
    
    // Extract sources from grounding metadata
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata as GroundingMetadata;
    const sources = groundingMetadata?.groundingChunks
      ?.map(chunk => chunk.web)
      .filter((web): web is { uri: string; title: string } => !!web) || [];

    // Deduplicate sources based on URI
    const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());

    return {
      companyName: query,
      summary: text,
      sources: uniqueSources,
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to fetch report.");
  }
};
