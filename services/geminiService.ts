import { GoogleGenAI, Type } from "@google/genai";
import { InventoryItem, Transaction } from "../types";

const SYSTEM_INSTRUCTION = `
You are an expert Inventory Management Consultant AI. 
Analyze the provided inventory data JSON. 
Provide insights in a structured JSON format. 
Identify items that are critically low, suggest restocking strategies, calculate potential lost revenue if stockouts occur, and suggest marketing for slow-moving items.
Keep advice concise and professional.
`;

export const analyzeInventory = async (items: InventoryItem[], recentTransactions: Transaction[]) => {
  try {
    if (!process.env.API_KEY) {
      console.warn("No API Key found. Returning mock insights.");
      return getMockInsights();
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const dataContext = JSON.stringify({
      inventory: items.map(i => ({ 
        name: i.name, 
        stock: i.stockQuantity, 
        reorderLevel: i.reorderLevel, 
        salesVelocity: i.annualDemand ? i.annualDemand / 12 : 'Unknown' 
      })),
      recentActivity: recentTransactions.slice(0, 10)
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this inventory data: ${dataContext}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ['STOCK', 'BUSINESS', 'FORECAST'] },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ['HIGH', 'MEDIUM', 'LOW'] }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text).insights;

  } catch (error) {
    console.error("Gemini API Error", error);
    return getMockInsights();
  }
};

const getMockInsights = () => [
  {
    type: 'STOCK',
    title: 'Low Stock Alert: Mechanical Keyboards',
    description: 'Stock is below 50% of reorder level. Based on sales velocity, stock out expected in 4 days.',
    severity: 'HIGH'
  },
  {
    type: 'BUSINESS',
    title: 'Dead Stock: Office Chairs',
    description: 'No movement in 30 days. Consider a 15% discount campaign to clear space.',
    severity: 'MEDIUM'
  },
  {
    type: 'FORECAST',
    title: 'Seasonal Demand Spike',
    description: 'Electronics usually see a 20% uptick next month. Prepare purchase orders now.',
    severity: 'LOW'
  }
];