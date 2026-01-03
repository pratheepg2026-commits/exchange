
import { GoogleGenAI, Type } from "@google/genai";
import { PricePoint, AIInsights } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMarketAnalysis = async (history: PricePoint[]): Promise<AIInsights> => {
  const priceData = history.map(p => `${p.time}: ₹${p.price.toFixed(2)}`).join(', ');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this historical day-by-day stock price data for the JBIS/INR pair: [${priceData}]. Each data point represents a unique trading day. Provide a sentiment, summary of the daily trends, a predicted price for the next 5 days, and a risk level. Return ONLY JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sentiment: {
            type: Type.STRING,
            description: "Market sentiment based on daily trends: Bullish, Bearish, or Neutral",
          },
          summary: {
            type: Type.STRING,
            description: "A professional summary of the daily price movements and their implications",
          },
          predictions: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER },
            description: "Predicted closing prices for the next 5 days in INR",
          },
          riskLevel: {
            type: Type.STRING,
            description: "Current daily trading risk level: Low, Medium, or High",
          }
        },
        required: ["sentiment", "summary", "predictions", "riskLevel"]
      }
    }
  });

  try {
    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as AIInsights;
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    throw new Error("Invalid AI analysis data");
  }
};
