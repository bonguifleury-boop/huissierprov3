
import React, { useState } from 'react';
import { searchLegalInfo } from '../services/geminiService';
import { Loader2, Search, ExternalLink, Globe, Save, ArrowLeft, Bookmark, History } from 'lucide-react';
import LegalTextRenderer from './LegalTextRenderer';
import { HistoryItem, ResearchRequest } from '../types';

interface LegalResearchProps {
  onSaveResearch: (item: any) => void;
  initialItem: HistoryItem | null;
  onBack: () => void;
}

const LegalResearch: React.FC<LegalResearchProps> = ({ onSaveResearch, initialItem, onBack }) => {
  // Use type assertion to narrow formData to ResearchRequest and fix access to 'query' property
  const [query, setQuery] = useState(() => {
    if (initialItem?.itemType === 'RESEARCH' && initialItem.formData) {
      return (initialItem.formData as ResearchRequest).query || '';
    }
    return '';
  });

  const [result, setResult] = useState<{ text: string, sources: { uri: string, title: string }[] } | null>(
    initialItem ? { text: initialItem.content, sources: initialItem.sources || [] } : null
  );
  const [loading, setLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setResult(null);
    setIsSaved(false);
    
    try {
      const data = await searchLegalInfo(query);
      setResult(data);
    } catch (err) {
      setResult({ text: "Une erreur est survenue lors de la recherche.", sources: [] });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!result) return;
    onSaveResearch({
      type: 'Veille Juridique',
      reference: query.substring(0, 20) + '...',
      parties: 'Recherche : ' + query.substring(0, 30),
      content: result.text,
      sources: result.sources,
      itemType: 'RESEARCH',
      formData: { query }
    });
    setIsSaved(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour au Tableau de bord
        </button>
        {result && !isSaved && (
          <button 
            onClick={handleSave}
            className="flex items-center px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-all"
          >
            <Bookmark className="h-4 w-4 mr-2 text-blue-500" />
            Sauvegarder la recherche
          </button>
        )}
        {isSaved && (
          <span className="text-xs text-emerald-600 font-bold flex items-center bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
            ✓ Recherche archivée
          </span>
        )}
      </div>

      <div className="bg-slate-900 rounded-2xl p-8 text-white shadow-xl border-b-4 border-emerald-500">
        <div className="flex items-center space-x-4 mb-6">
           <div className="bg-emerald-500/20 p-3 rounded-xl border border-emerald-500/30">
              <Globe className="h-6 w-6 text-emerald-400" />
           </div>
           <div>
              <h2 className="text-2xl font-bold uppercase tracking-tight">Veille & Recherche Juridique</h2>
              <p className="text-slate-400 text-sm">Vérification en temps réel via Google Search Grounding.</p>
           </div>
        </div>

        <form onSubmit={handleSearch} className="relative group">
           <input 
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex: Réforme des saisies au Congo 2024, Jurisprudence expulsion France..."
              className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl py-4 pl-14 pr-32 focus:border-blue-500 focus:ring-0 transition-all text-lg placeholder-slate-500"
           />
           <Search className="absolute left-5 top-5 h-6 w-6 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
           <button 
             type="submit"
             disabled={loading || !query.trim()}
             className="absolute right-3 top-2.5 bottom-2.5 bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-lg font-bold text-sm transition-all disabled:opacity-50 flex items-center"
           >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Rechercher'}
           </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm min-h-[400px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl flex justify-between items-center text-xs font-bold text-slate-500">
              <span className="flex items-center uppercase tracking-widest"><History className="h-3 w-3 mr-2" /> Rapport de l'IA</span>
              <span>Propulsé par Google Search</span>
            </div>
            <div className="p-8">
              {loading ? (
                <div className="space-y-6 animate-pulse">
                  <div className="h-4 bg-slate-100 rounded w-1/4"></div>
                  <div className="h-32 bg-slate-100 rounded w-full"></div>
                  <div className="h-24 bg-slate-100 rounded w-5/6"></div>
                </div>
              ) : result ? (
                <LegalTextRenderer text={result.text} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-20 text-slate-300">
                  <Search className="h-16 w-16 mb-4 opacity-10" />
                  <p>Posez une question juridique ci-dessus.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 h-fit">
             <h3 className="font-bold text-slate-800 mb-4 flex items-center text-sm uppercase tracking-wider">
               <ExternalLink className="h-4 w-4 mr-2 text-blue-500" />
               Sources & Références
             </h3>
             <div className="space-y-3">
               {result?.sources && result.sources.length > 0 ? (
                 result.sources.map((source, idx) => (
                   <a 
                    key={idx} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block p-3 bg-slate-50 border border-slate-100 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all group"
                   >
                     <p className="text-xs font-bold text-slate-800 line-clamp-2 group-hover:text-blue-700">{source.title}</p>
                     <p className="text-[10px] text-slate-400 mt-1 truncate">{new URL(source.uri).hostname}</p>
                   </a>
                 ))
               ) : (
                 <p className="text-[10px] text-slate-400 italic">Aucune source externe identifiée pour le moment.</p>
               )}
             </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
             <h4 className="font-bold text-blue-800 text-xs uppercase mb-2">Conseil de l'assistant</h4>
             <p className="text-[11px] text-blue-700 leading-relaxed italic">
               "Utilisez des mots-clés précis comme 'Code de procédure civile article 123' ou 'Décret n°...' pour des résultats plus rigoureux."
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalResearch;
