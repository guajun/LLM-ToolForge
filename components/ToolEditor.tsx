import React, { useState } from 'react';
import { ToolDefinition, ToolParameter, ParameterType } from '../types';
import { Plus, Trash2, GripVertical, AlertCircle } from 'lucide-react';

interface ToolEditorProps {
  tool: ToolDefinition;
  onUpdate: (tool: ToolDefinition) => void;
  onDelete: (id: string) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export const ToolEditor: React.FC<ToolEditorProps> = ({ tool, onUpdate, onDelete }) => {
  
  const updateField = (field: keyof ToolDefinition, value: string) => {
    onUpdate({ ...tool, [field]: value });
  };

  const addParameter = () => {
    const newParam: ToolParameter = {
      id: generateId(),
      name: '',
      type: ParameterType.STRING,
      description: '',
      required: true,
      properties: []
    };
    onUpdate({ ...tool, parameters: [...tool.parameters, newParam] });
  };

  const updateParameter = (id: string, field: keyof ToolParameter, value: any) => {
    const newParams = tool.parameters.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    );
    onUpdate({ ...tool, parameters: newParams });
  };

  const deleteParameter = (id: string) => {
    onUpdate({ ...tool, parameters: tool.parameters.filter(p => p.id !== id) });
  };

  return (
    <div className="flex flex-col h-full bg-dark-900 overflow-y-auto">
      {/* Header */}
      <div className="p-6 border-b border-dark-700 bg-dark-800/50 sticky top-0 z-10 backdrop-blur-md">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-xl font-semibold text-white">Edit Tool</h2>
          <button 
            onClick={() => onDelete(tool.id)}
            className="text-red-400 hover:text-red-300 hover:bg-red-400/10 p-2 rounded-lg transition-colors"
            title="Delete Tool"
          >
            <Trash2 size={18} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Function Name</label>
            <input
              type="text"
              value={tool.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g. getStockPrice"
              className="w-full bg-dark-900 border border-dark-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500 transition-colors font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Description</label>
            <textarea
              value={tool.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe what this function does..."
              className="w-full bg-dark-900 border border-dark-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500 transition-colors text-sm resize-none h-20"
            />
          </div>
        </div>
      </div>

      {/* Parameters */}
      <div className="p-6 flex-1">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Parameters</h3>
          <button
            onClick={addParameter}
            className="flex items-center space-x-1 text-primary-500 hover:text-primary-400 text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            <span>Add Parameter</span>
          </button>
        </div>

        <div className="space-y-4">
          {tool.parameters.length === 0 && (
            <div className="text-center py-10 border-2 border-dashed border-dark-700 rounded-xl">
              <p className="text-gray-500 text-sm">No parameters defined.</p>
              <button onClick={addParameter} className="mt-2 text-primary-500 text-sm hover:underline">Add one now</button>
            </div>
          )}

          {tool.parameters.map((param) => (
            <div key={param.id} className="bg-dark-800 border border-dark-700 rounded-lg p-4 group hover:border-dark-600 transition-all">
              <div className="flex items-start gap-3">
                <div className="mt-2 text-dark-700 cursor-grab active:cursor-grabbing">
                  <GripVertical size={16} />
                </div>
                
                <div className="flex-1 space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={param.name}
                        onChange={(e) => updateParameter(param.id, 'name', e.target.value)}
                        placeholder="Parameter Name"
                        className="w-full bg-dark-900 border border-dark-700 rounded px-2 py-1.5 text-sm text-white focus:border-primary-500 focus:outline-none font-mono"
                      />
                    </div>
                    <div className="w-32">
                      <select
                        value={param.type}
                        onChange={(e) => updateParameter(param.id, 'type', e.target.value)}
                        className="w-full bg-dark-900 border border-dark-700 rounded px-2 py-1.5 text-sm text-gray-300 focus:border-primary-500 focus:outline-none"
                      >
                        {Object.values(ParameterType).map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      onClick={() => deleteParameter(param.id)}
                      className="text-dark-700 hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={param.description}
                    onChange={(e) => updateParameter(param.id, 'description', e.target.value)}
                    placeholder="Parameter Description"
                    className="w-full bg-dark-900/50 border border-dark-700/50 rounded px-2 py-1.5 text-sm text-gray-400 focus:border-primary-500 focus:outline-none focus:text-white"
                  />

                  <div className="flex items-center gap-4">
                    <label className="flex items-center space-x-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={param.required}
                        onChange={(e) => updateParameter(param.id, 'required', e.target.checked)}
                        className="w-4 h-4 rounded border-dark-600 text-primary-600 bg-dark-900 focus:ring-offset-dark-900"
                      />
                      <span className="text-xs text-gray-400">Required</span>
                    </label>

                    {param.type === ParameterType.ARRAY && (
                      <div className="flex items-center space-x-2">
                         <span className="text-xs text-gray-500">Item Type:</span>
                         <select
                            value={param.itemType || ParameterType.STRING}
                            onChange={(e) => updateParameter(param.id, 'itemType', e.target.value)}
                            className="bg-dark-900 border border-dark-700 rounded px-2 py-1 text-xs text-gray-300 focus:border-primary-500 focus:outline-none"
                          >
                            <option value={ParameterType.STRING}>STRING</option>
                            <option value={ParameterType.NUMBER}>NUMBER</option>
                            <option value={ParameterType.BOOLEAN}>BOOLEAN</option>
                          </select>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Helper Tip */}
        <div className="mt-8 flex items-start gap-2 text-xs text-gray-500 bg-blue-900/10 p-3 rounded border border-blue-900/20">
          <AlertCircle size={14} className="mt-0.5 text-blue-400" />
          <p>
            Complex nested objects are currently simplified in this editor. 
            For deep nesting, consider using the "Generate with AI" feature to build the structure initially.
          </p>
        </div>
      </div>
    </div>
  );
};