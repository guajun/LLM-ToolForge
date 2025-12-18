import { GoogleGenAI, Type } from "@google/genai";
import { ToolDefinition, ParameterType, ToolParameter } from "../types";

// Helper to generate a unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Gemini to generate a structured Tool Definition from a natural language description.
 */
export const generateToolFromDescription = async (description: string): Promise<ToolDefinition> => {
  const model = "gemini-2.5-flash";

  const response = await ai.models.generateContent({
    model,
    contents: `Create a function calling tool definition based on this description: "${description}". 
    Focus on creating precise parameter names and descriptions.
    Return the result as a strict JSON object.`,
    config: {
      systemInstruction: "You are an expert API designer. You convert natural language requirements into strict Function Declaration schemas.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "The function name (camelCase)" },
          description: { type: Type.STRING, description: "Detailed description of what the function does" },
          parameters: {
            type: Type.ARRAY,
            description: "List of parameters for the function",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: { 
                  type: Type.STRING, 
                  enum: ["STRING", "NUMBER", "INTEGER", "BOOLEAN", "ARRAY", "OBJECT"] 
                },
                description: { type: Type.STRING },
                required: { type: Type.BOOLEAN },
                itemType: { 
                    type: Type.STRING, 
                    enum: ["STRING", "NUMBER", "INTEGER", "BOOLEAN"],
                    description: "Only used if type is ARRAY. Specifies the type of items in the array."
                }
              },
              required: ["name", "type", "description", "required"]
            }
          }
        },
        required: ["name", "description", "parameters"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");

  try {
    const rawData = JSON.parse(text);
    
    // Map the raw JSON response to our UI internal state structure
    const uiParameters: ToolParameter[] = rawData.parameters.map((p: any) => ({
      id: generateId(),
      name: p.name,
      type: p.type as ParameterType,
      description: p.description,
      required: p.required,
      itemType: p.itemType as ParameterType | undefined,
      properties: [] // Complex nested object generation skipped for simplicity in this demo, keeping it flat-ish
    }));

    return {
      id: generateId(),
      name: rawData.name,
      description: rawData.description,
      parameters: uiParameters
    };
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("Failed to generate tool structure");
  }
};