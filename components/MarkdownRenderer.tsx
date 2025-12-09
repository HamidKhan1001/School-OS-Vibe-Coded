import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

// A simple approach for this demo: handling basic markdown replacement for bold, headers, and lists.
// In a full production app, use 'react-markdown'. For this zero-dependency demo, we'll map simple formatting.

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');

  return (
    <div className="space-y-2 text-slate-800 leading-relaxed text-sm md:text-base">
      {lines.map((line, index) => {
        // Headers
        if (line.startsWith('### ')) return <h3 key={index} className="text-lg font-bold text-primary mt-4 mb-2">{line.replace('### ', '')}</h3>;
        if (line.startsWith('## ')) return <h2 key={index} className="text-xl font-bold text-slate-900 mt-6 mb-3 border-b pb-1">{line.replace('## ', '')}</h2>;
        if (line.startsWith('# ')) return <h1 key={index} className="text-2xl font-bold text-indigo-700 mt-6 mb-4">{line.replace('# ', '')}</h1>;
        
        // Horizontal Rule
        if (line.trim() === '---') return <hr key={index} className="my-6 border-slate-300" />;

        // List items
        if (line.trim().startsWith('- ')) {
            const text = line.trim().substring(2);
            return <li key={index} className="ml-4 list-disc text-slate-700 font-medium">{formatInline(text)}</li>;
        }
        if (line.trim().match(/^\d+\.\s/)) {
             // Basic detection for numbered lists
            return <div key={index} className="ml-4 mb-1">{formatInline(line)}</div>;
        }
        
        // Empty lines
        if (line.trim() === '') return <div key={index} className="h-2" />;

        // Standard paragraph
        return <p key={index} className="whitespace-pre-wrap">{formatInline(line)}</p>;
      })}
    </div>
  );
};

// Helper to handle bold (**text**)
const formatInline = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

export default MarkdownRenderer;
