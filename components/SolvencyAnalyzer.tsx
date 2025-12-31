
import React, { useState, useEffect } from 'react';
import { analyzeSolvency } from '../services/geminiService';
import { Loader2, Search, TrendingUp, FileCheck, ShieldAlert, Save, ArrowLeft, CheckCircle2 } from 'lucide-react';
import LegalTextRenderer from './LegalTextRenderer';
import { HistoryItem, SolvencyRequest } from '../types';

interface SolvencyAnalyzerProps {
  onSaveAnalysis: (item: any) => void;
  initialItem: HistoryItem | null;
  onBack: () => void;
}

const SolvencyAnalyzer: React.FC<SolvencyAnalyzerProps> = ({ onSaveAnalysis, initialItem, onBack }) => {
  // Fix: Cast formData to SolvencyRequest to safely access debtorInfo and financialData properties
  const [debtorInfo, setDebtorInfo] = useState(() => {
    if (initialItem?.itemType === 'ANALYSIS') {
      return (initialItem.formData as SolvencyRequest)?.debtorInfo || '';
    }
    return '';
  });
  
  const [financialData, setFinancialData] = useState(() => {
    if (initialItem?.itemType === 'ANALYSIS') {
      return (initialItem.formData as SolvencyRequest)?.financialData || '';
    }
    return '';
  });

  const [analysis, setAnalysis] = useState(initialItem?.content || '');
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState(false);

  // Auto-save brouillon
  useEffect(() => {
    if (!initialItem) {
      const draft = { debtorInfo, financialData, analysis };
      localStorage.setItem('huissierTech_analyzer_draft', JSON.stringify(draft));
    }
  }, [debtorInfo, financialData, analysis, initialItem]);

  // Charger brouillon au montage
  useEffect(() => {
    if (!initialItem) {
      const savedDraft = localStorage.getItem('huissierTech_analyzer_draft');
      if (savedDraft) {
        const { debtorInfo: d, financialData: f, analysis: a } = JSON.parse(savedDraft);
        if (!debtorInfo) setDebtorInfo(d);
        if (!financialData) setFinancialData(f);
        if (!analysis) setAnalysis(a);
      }
    }
  }, []);

  useEffect(() => {
    if (analysis) {
      const match = analysis.match(/(\d{1,3})\/100/);
      if (match) setScore(parseInt(match[1]));
    }
  }, [analysis]);

  const handleAnalyze = async () => {
    if (!debtorInfo.trim()) return;
    setLoading(true);
    setAnalysis('');
    setScore(null);
    try {
      const result = await analyzeSolvency({ debtorInfo, financialData });
      setAnalysis(result);
    } catch (e) {
      setAnalysis("Erreur d'analyse.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    onSaveAnalysis({
      type: 'Analyse Solvabilité',
      reference: debtorInfo.substring(0, 15) + '...',
      parties: debtorInfo.split('\n')[0] || 'Débiteur Inconnu',
      content: analysis,
      itemType: 'ANALYSIS',
      formData: { debtorInfo, financialData }
    });
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  const getScoreColor = (s: number) => {
    if (s > 70) return 'text-emerald-600 bg-emerald-100 border-emerald-200';
    if (s > 40) return 'text-orange-600 bg-orange-100 border-orange-200';
    return 'text-red-600 bg-red-100 border-red-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center no-print">
        <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour au Tableau de bord
        </button>
        <div className="flex items-center space-x-4">
           {saveStatus && (
              <span className="text-xs text-emerald-600 font-bold flex items-center animate-fade-in">
                <CheckCircle2 className="h-3 w-3 mr-1" /> Analyse Archivée
              </span>
            )}
           <button 
            disabled={!analysis} 
            onClick={handleSave}
            className="flex items-center px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Save className="h-4 w-4 mr-2" /> Enregistrer le rapport
          </button>
        </div>
      </div>

      <div className="bg-emerald-900 rounded-xl p-6 text-white shadow-lg flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1 uppercase tracking-tight">Diagnostic de Solvabilité</h2>
          <p className="text-emerald-200 text-sm">Évaluation du risque de recouvrement et stratégie d'exécution.</p>
        </div>
        <TrendingUp className="h-10 w-10 text-emerald-300 opacity-50" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
           <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
             <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Identification du débiteur</label>
             <textarea 
               className="w-full rounded-lg border-slate-200 border p-3 text-sm focus:ring-2 focus:ring-emerald-500 min-h-[140px]"
               placeholder="Nom, Adresse, Situation pro, Employeur connu..."
               value={debtorInfo}
               onChange={(e) => setDebtorInfo(e.target.value)}
             />
           </div>

           <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
             <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Éléments de patrimoine</label>
             <textarea 
               className="w-full rounded-lg border-slate-200 border p-3 text-sm focus:ring-2 focus:ring-emerald-500 min-h-[140px]"
               placeholder="Comptes bancaires, véhicules, biens immobiliers, saisies en cours..."
               value={financialData}
               onChange={(e) => setFinancialData(e.target.value)}
             />
           </div>

           <button 
             onClick={handleAnalyze}
             disabled={loading || !debtorInfo}
             className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-lg flex items-center justify-center transition-all shadow-md disabled:opacity-50"
           >
             {loading ? <Loader2 className="animate-spin h-5 w-5 mr-2"/> : <Search className="h-5 w-5 mr-2"/>}
             {initialItem ? 'Relancer l\'IA' : 'Lancer le diagnostic'}
           </button>
        </div>

        <div className="md:col-span-2 space-y-4">
            {score !== null && (
              <div className={`p-4 rounded-xl border-2 flex items-center justify-between shadow-sm animate-in slide-in-from-top ${getScoreColor(score)}`}>
                <div className="flex items-center space-x-3">
                  <ShieldAlert className="h-6 w-6" />
                  <span className="font-bold">Indice de recouvrabilité estimé</span>
                </div>
                <div className="text-3xl font-black">{score}/100</div>
              </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col min-h-[500px]">
                <div className="bg-slate-50 p-4 border-b border-slate-100 font-bold text-slate-700 flex justify-between items-center">
                   <span>Rapport de clerc d'huissier</span>
                   <span className="text-[10px] text-slate-400 font-normal uppercase">Sauvegarde locale active</span>
                </div>
                <div className="flex-1 p-8 overflow-auto">
                   {!analysis && !loading && (
                     <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-30">
                       <FileCheck className="h-16 w-16 mb-4" />
                       <p className="text-center">Saisissez les données pour lancer l'analyse.</p>
                     </div>
                   )}
                   {loading && (
                     <div className="space-y-6 animate-pulse">
                       <div className="h-6 bg-slate-100 rounded w-1/4"></div>
                       <div className="h-32 bg-slate-100 rounded w-full"></div>
                       <div className="h-6 bg-slate-100 rounded w-1/2"></div>
                       <div className="h-24 bg-slate-100 rounded w-full"></div>
                     </div>
                   )}
                   {analysis && <LegalTextRenderer text={analysis} />}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SolvencyAnalyzer;
