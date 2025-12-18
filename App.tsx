import React, { useState, useEffect } from 'react';
import { 
  Code, 
  Wand2, 
  Layout, 
  Download, 
  Menu, 
  X, 
  PlusCircle, 
  Terminal,
  ChevronRight
} from 'lucide-react';
import { ToolDefinition, ToolParameter, ParameterType } from './types';
import { ToolEditor } from './components/ToolEditor';
import { generateToolFromDescription } from './services/gemini';

// Helper to format the tool into standard Gemini/OpenAI JSON Schema
const formatToolOutput = (tool: ToolDefinition) => {
  const properties: Record<string, any> = {};
  const requiredList: string[] = [];

  tool.parameters.forEach(p => {
    properties[p.name] = {
      type: p.type,
      description: p.description,
    };
    if (p.type === ParameterType.ARRAY && p.itemType) {
        properties[p.name].items = { type: p.itemType };
    }
    if (p.required) {
      requiredList.push(p.name);
    }
  });

  return {
    name: tool.name,
    description: tool.description,
    parameters: {
      type: "OBJECT",
      properties,
      required: requiredList
    }
  };
};

const INITIAL_TOOL: ToolDefinition = {
  id: '1',
  name: 'getWeather',
  description: 'Get the current weather for a specific location.',
  parameters: [
    { id: 'p1', name: 'location', type: ParameterType.STRING, description: 'The city and state, e.g. San Francisco, CA', required: true },
    { id: 'p2', name: 'unit', type: ParameterType.STRING, description: 'Temperature unit', required: false }
  ]
};

export default function App() {
  const [tools, setTools] = useState<ToolDefinition[]>([INITIAL_TOOL]);
  const [activeToolId, setActiveToolId] = useState<string>(INITIAL_TOOL.id);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [outputMode, setOutputMode] = useState<'JSON' | 'TS'>('JSON');

  const activeTool = tools.find(t => t.id === activeToolId) || tools[0];

  const handleCreateTool = () => {
    const newTool: ToolDefinition = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'newFunction',
      description: '',
      parameters: []
    };
    setTools([...tools, newTool]);
    setActiveToolId(newTool.id);
    if (window.innerWidth < 1024) setIsMobileMenuOpen(false);
  };

  const handleUpdateTool = (updated: ToolDefinition) => {
    setTools(tools.map(t => t.id === updated.id ? updated : t));
  };

  const handleDeleteTool = (id: string) => {
    if (tools.length === 1) return; // Prevent deleting last tool
    const newTools = tools.filter(t => t.id !== id);
    setTools(newTools);
    if (activeToolId === id) setActiveToolId(newTools[0].id);
  };

  const handleGenerateTool = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const generatedTool = await generateToolFromDescription(aiPrompt);
      setTools([...tools, generatedTool]);
      setActiveToolId(generatedTool.id);
      setIsAiModalOpen(false);
      setAiPrompt('');
    } catch (error) {
      alert("Failed to generate tool. Please check your API key or try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Derived output
  const outputObject = formatToolOutput(activeTool);
  const outputString = outputMode === 'JSON' 
    ? JSON.stringify(outputObject, null, 2)
    : `// TypeScript Interface
interface ${activeTool.name.charAt(0).toUpperCase() + activeTool.name.slice(1)}Args {
${activeTool.parameters.map(p => `  /** ${p.description} */
  ${p.name}${p.required ? '' : '?'}: ${p.type === 'ARRAY' ? (p.itemType ? p.itemType.toLowerCase() + '[]' : 'any[]') : p.type.toLowerCase()};`).join('\n')}
}

// Gemini Tool Declaration
const ${activeTool.name}Tool = {
  name: "${activeTool.name}",
  description: "${activeTool.description}",
  parameters: {
    type: "OBJECT",
    properties: {
${activeTool.parameters.map(p => `      ${p.name}: {
        type: "${p.type}",
        description: "${p.description}"${p.type === 'ARRAY' && p.itemType ? `,\n        items: { type: "${p.itemType}" }` : ''}
      }`).join(',\n')}
    },
    required: [${activeTool.parameters.filter(p => p.required).map(p => `"${p.name}"`).join(', ')}]
  }
};`;

  return (
    <div className="flex h-screen bg-dark-900 text-gray-200 overflow-hidden font-sans">
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed w-full top-0 bg-dark-900 border-b border-dark-700 z-50 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Layout className="text-primary-500" size={24} />
          <span className="font-bold text-white">ToolForge</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-300">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar (List) */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 w-64 bg-dark-800 border-r border-dark-700 z-40 transform transition-transform duration-200 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col
      `}>
        <div className="p-4 border-b border-dark-700 hidden lg:flex items-center space-x-2">
          <Layout className="text-primary-500" size={24} />
          <span className="font-bold text-xl text-white tracking-tight">ToolForge</span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <div className="px-3 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
            Your Tools
          </div>
          {tools.map(tool => (
            <button
              key={tool.id}
              onClick={() => {
                setActiveToolId(tool.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between group transition-colors ${
                activeToolId === tool.id 
                  ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' 
                  : 'hover:bg-dark-700 text-gray-400 hover:text-white'
              }`}
            >
              <div className="truncate font-medium text-sm">{tool.name || 'Untitled Tool'}</div>
              {activeToolId === tool.id && <ChevronRight size={14} />}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-dark-700 space-y-2">
          <button 
            onClick={() => setIsAiModalOpen(true)}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-purple-900/20"
          >
            <Wand2 size={16} />
            <span>Generate with AI</span>
          </button>
          <button 
            onClick={handleCreateTool}
            className="w-full flex items-center justify-center space-x-2 bg-dark-700 hover:bg-dark-600 text-gray-200 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            <PlusCircle size={16} />
            <span>New Blank Tool</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:flex-row h-full pt-16 lg:pt-0 relative">
        
        {/* Editor Column */}
        <div className="flex-1 min-w-0 border-r border-dark-700 h-full">
          <ToolEditor 
            tool={activeTool} 
            onUpdate={handleUpdateTool} 
            onDelete={handleDeleteTool}
          />
        </div>

        {/* Preview Column */}
        <div className="lg:w-[450px] bg-dark-900 flex flex-col h-full border-t lg:border-t-0 border-dark-700">
          <div className="p-3 border-b border-dark-700 flex justify-between items-center bg-dark-800/30">
            <div className="flex space-x-1 bg-dark-800 p-1 rounded-lg">
              <button 
                onClick={() => setOutputMode('JSON')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${outputMode === 'JSON' ? 'bg-dark-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
              >
                JSON
              </button>
              <button 
                onClick={() => setOutputMode('TS')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${outputMode === 'TS' ? 'bg-dark-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
              >
                TypeScript
              </button>
            </div>
            <button 
              className="text-gray-400 hover:text-primary-400 transition-colors p-2 rounded-md hover:bg-dark-800"
              title="Copy to Clipboard"
              onClick={() => navigator.clipboard.writeText(outputString)}
            >
              <Download size={18} />
            </button>
          </div>
          
          <div className="flex-1 overflow-auto p-4 bg-[#0d1117]">
             <pre className="font-mono text-xs text-green-400 whitespace-pre-wrap leading-relaxed">
               {outputString}
             </pre>
          </div>

          {/* Usage Hint */}
          <div className="p-4 border-t border-dark-700 bg-dark-800/30 text-xs text-gray-500">
            <div className="flex items-start gap-2">
              <Terminal size={14} className="mt-0.5 shrink-0" />
              <p>Ready to copy-paste into your <span className="text-gray-300 font-mono">tools</span> config array.</p>
            </div>
          </div>
        </div>

      </main>

      {/* AI Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-dark-800 w-full max-w-md rounded-xl border border-dark-600 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2 text-purple-400">
                  <Wand2 size={20} />
                  <h3 className="font-semibold text-lg text-white">Generate Tool</h3>
                </div>
                <button onClick={() => setIsAiModalOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              
              <p className="text-gray-400 text-sm mb-4">
                Describe the function you need (e.g., "A tool to search for books by author and genre"). 
                Gemini will generate the parameters for you.
              </p>
              
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe your tool..."
                className="w-full bg-dark-900 border border-dark-700 rounded-lg p-3 text-white focus:border-purple-500 focus:outline-none resize-none h-32 mb-4 text-sm"
              />

              <div className="flex justify-end space-x-3">
                <button 
                  onClick={() => setIsAiModalOpen(false)}
                  className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerateTool}
                  disabled={isGenerating || !aiPrompt.trim()}
                  className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"/>
                      <span>Generating...</span>
                    </>
                  ) : (
                    <span>Generate</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}