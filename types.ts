// Matching strict Google GenAI SDK types where possible, but simplified for UI state

export enum ParameterType {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  INTEGER = 'INTEGER',
  BOOLEAN = 'BOOLEAN',
  ARRAY = 'ARRAY',
  OBJECT = 'OBJECT'
}

export interface ToolParameter {
  id: string; // Internal UI ID
  name: string;
  type: ParameterType;
  description: string;
  required: boolean;
  // For Arrays
  itemType?: ParameterType;
  // For Objects (simplified nesting for UI)
  properties?: ToolParameter[]; 
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  parameters: ToolParameter[];
}

export interface GeneratedToolResponse {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  }
}