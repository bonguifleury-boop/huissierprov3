
import React, { useState, useRef } from 'react';
import { analyzeFieldImage } from '../services/geminiService';
import { Camera, Upload, Loader2, ArrowLeft, Save, Trash2, CheckCircle, Image as ImageIcon, Mic, RefreshCw, FileText } from 'lucide-react';
import LegalTextRenderer from './LegalTextRenderer';
import { HistoryItem } from '../types';

interface FieldModeProps {
  onSaveObservation: (item: any) => void;
  initialItem: HistoryItem | null;
  onBack: () => void;
}

const FieldMode: React.FC<FieldModeProps> = ({ onSaveObservation, initialItem, onBack }) => {
  const [image, setImage] = useState<string | null>(initialItem?.imageUrl || null);
  const [context, setContext] = useState('');
  const [result, setResult] = useState(initialItem?.content || '');
  const [loading, setLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setIsSaved(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setResult('');
    try {
      const analysis = await analyzeFieldImage(image, context);
      setResult(analysis);
    } catch (err) {
      setResult("Erreur lors de l'analyse visuelle.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    onSaveObservation({
      type: 'Constat de Terrain',
      reference: 'FIELD-' + new Date().getTime().toString().slice(-4),
      parties: 'Observation visuelle',
      content: result,
      imageUrl: image,
      itemType: 'FIELD',
      formData: { context }
    });
    setIsSaved(true);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-center no-print">
        <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </button>
        {result && !isSaved && (
          <button 
            onClick={handleSave}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-blue-700 transition-all"
          >
            <Save className="h-4 w-4 mr-2" />
            Archiver le constat
          </button>
        )}
        {isSaved && (
          <span className="flex items-center px-4 py-2 bg-emerald-100 text-emerald-700 rounded-xl text-sm font-bold border border-emerald-200">
            <CheckCircle className="h-4 w-4 mr-2" />
            Constat archivé
          </span>
        )}
      </div>

      <div className="bg-gradient-to-r from-slate-900 to-blue-900 rounded-2xl p-6 md:p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
             <div className="bg-blue-500/20 p-4 rounded-2xl border border-blue-400/30">
                <Camera className="h-8 w-8 text-blue-400" />
             </div>
             <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter">Mode Terrain</h2>
                <p className="text-blue-200 text-sm">Analyse visuelle et rédaction instantanée de vos constats.</p>
             </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Panneau de capture */}
        <div className="space-y-6">
           <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col items-center justify-center min-h-[400px] relative group">
              {image ? (
                <>
                  <img src={image} alt="Constat" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                    <button 
                      onClick={() => fileInputRef.current?.click()} 
                      className="p-4 bg-white text-slate-900 rounded-full hover:scale-110 transition-transform shadow-xl"
                    >
                      <RefreshCw className="h-6 w-6" />
                    </button>
                    <button 
                      onClick={() => setImage(null)} 
                      className="p-4 bg-red-500 text-white rounded-full hover:scale-110 transition-transform shadow-xl"
                    >
                      <Trash2 className="h-6 w-6" />
                    </button>
                  </div>
                </>
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()} 
                  className="flex flex-col items-center justify-center cursor-pointer p-10 text-slate-400 hover:text-blue-500 transition-colors"
                >
                  <div className="p-8 bg-slate-50 rounded-3xl border-4 border-dashed border-slate-200 group-hover:border-blue-200 transition-all">
                    <Camera className="h-16 w-16 mb-4 opacity-50" />
                    <p className="font-bold">Capturer une preuve</p>
                    <p className="text-xs text-slate-400 mt-2">Cliquez pour ouvrir la caméra ou l'album</p>
                  </div>
                </div>
              )}
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" capture="environment" />
           </div>

           <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center">
                <Mic className="h-3 w-3 mr-2 text-blue-500" />
                Notes ou contexte (Optionnel)
              </label>
              <textarea 
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Ex: 'Entrée principale du bâtiment, serrure de marque Fichet...'"
                className="w-full bg-slate-50 border-slate-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500 min-h-[100px]"
              />
              <button 
                onClick={handleAnalyze}
                disabled={loading || !image}
                className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center hover:bg-slate-800 transition-all disabled:opacity-50 shadow-lg"
              >
                {loading ? <Loader2 className="h-5 w-5 mr-2 animate-spin" /> : <RefreshCw className="h-5 w-5 mr-2" />}
                Générer la rédaction juridique
              </button>
           </div>
        </div>

        {/* Panneau de rédaction */}
        <div className="space-y-6">
           <div className="bg-white rounded-2xl border border-slate-200 shadow-sm min-h-[550px] flex flex-col">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                <span className="text-xs font-bold text-slate-500 flex items-center">
                  <FileText className="h-4 w-4 mr-2 text-emerald-500" />
                  TRANSCRIPTION DU CONSTAT
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">IA Visuelle Active</span>
              </div>
              <div className="p-8 flex-1 overflow-auto">
                 {loading ? (
                   <div className="space-y-6 animate-pulse">
                     <div className="h-6 bg-slate-100 rounded w-1/3"></div>
                     <div className="h-32 bg-slate-100 rounded w-full"></div>
                     <div className="h-24 bg-slate-100 rounded w-5/6"></div>
                   </div>
                 ) : result ? (
                   <LegalTextRenderer text={result} />
                 ) : (
                   <div className="h-full flex flex-col items-center justify-center text-slate-300 py-20 text-center">
                     <ImageIcon className="h-16 w-16 mb-4 opacity-10" />
                     <p>Prenez une photo pour commencer<br/>la rédaction automatique.</p>
                   </div>
                 )}
              </div>
           </div>

           <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
              <h4 className="font-bold text-blue-800 text-xs uppercase mb-3 flex items-center">
                💡 Astuce métier
              </h4>
              <p className="text-[11px] text-blue-700 leading-relaxed italic">
                "En mode terrain, l'IA détecte automatiquement les marques, les numéros de série et les types de dégradations. Assurez-vous d'avoir une bonne luminosité."
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default FieldMode;
