
import React from 'react';

interface LegalTextRendererProps {
  text: string;
}

const LegalTextRenderer: React.FC<LegalTextRendererProps> = ({ text }) => {
  if (!text) return null;

  const parseBold = (str: string) => {
    return str.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-950">$1</strong>');
  };

  const renderContent = () => {
    return text.split('\n').map((line, index) => {
      const trimmedLine = line.trim();

      // Titres principaux (Centrés et gras)
      if (trimmedLine.startsWith('# ')) {
        return (
          <h1 key={index} className="text-2xl font-black mt-8 mb-6 text-center uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-2">
            <span dangerouslySetInnerHTML={{ __html: parseBold(trimmedLine.substring(2)) }} />
          </h1>
        );
      }

      // Sous-titres de sections
      if (trimmedLine.startsWith('## ')) {
        return (
          <h2 key={index} className="text-lg font-bold mt-8 mb-4 uppercase text-slate-800 flex items-center">
            <span className="bg-slate-900 text-white px-2 py-0.5 mr-2 text-sm">SEC.</span>
            <span dangerouslySetInnerHTML={{ __html: parseBold(trimmedLine.substring(3)) }} />
          </h2>
        );
      }

      // Lignes de séparation
      if (trimmedLine === '---' || trimmedLine === '***') {
        return <hr key={index} className="my-8 border-t-2 border-slate-200" />;
      }

      // Listes à puces (avec support du gras à l'intérieur)
      if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
        const content = trimmedLine.substring(2);
        return (
          <div key={index} className="flex items-start mb-2 ml-4">
            <span className="text-slate-400 mr-3 mt-1.5">•</span>
            <p className="flex-1" dangerouslySetInnerHTML={{ __html: parseBold(content) }} />
          </div>
        );
      }

      // Lignes vides
      if (trimmedLine === '') {
        return <div key={index} className="h-4"></div>;
      }

      // Paragraphes normaux
      return (
        <p key={index} className="mb-3 text-justify leading-relaxed text-slate-800">
          <span dangerouslySetInnerHTML={{ __html: parseBold(line) }} />
        </p>
      );
    });
  };

  return (
    <div className="font-serif text-[11pt] md:text-[12pt] leading-[1.6] print:text-black">
      {renderContent()}
    </div>
  );
};

export default LegalTextRenderer;
