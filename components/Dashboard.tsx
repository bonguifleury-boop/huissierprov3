
import React, { useState } from 'react';
import { ViewState, HistoryItem } from '../types';
import { FileText, Activity, Clock, ChevronRight, FileCheck, Search, Trash2, RotateCcw, Plus, ListFilter, Globe, Camera } from 'lucide-react';

interface DashboardProps {
  history: HistoryItem[];
  onChangeView: (view: ViewState) => void;
  onRestoreItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onNewDocument: () => void;
  onNewAnalysis: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ history, onChangeView, onRestoreItem, onDeleteItem, onNewDocument, onNewAnalysis }) => {
  const [filter, setFilter] = useState<'ALL' | 'DOC' | 'ANALYSIS' | 'RESEARCH' | 'FIELD'>('ALL');

  const filteredHistory = history.filter(item => {
    if (filter === 'ALL') return true;
    return item.itemType === filter;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden border-b-4 border-blue-600">
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-2 tracking-tight">HuissierTech Assistant</h2>
          <p className="text-slate-400 max-w-xl text-sm leading-relaxed">
            Plateforme professionnelle d'automatisation juridique. Vos dossiers sont chiffrés et sauvegardés sur votre infrastructure Actoire.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div onClick={onNewDocument} className="md:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-400 transition-all cursor-pointer group">
          <div className="flex flex-col items-center text-center">
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all mb-4">
              <Plus className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Nouvel Acte</h3>
            <p className="text-xs text-slate-500 mt-1">Rédaction IA assistée</p>
          </div>
        </div>

        <div onClick={() => onChangeView(ViewState.FIELD)} className="md:col-span-1 bg-slate-900 p-6 rounded-xl shadow-xl hover:scale-[1.02] transition-all cursor-pointer group border-b-4 border-emerald-500">
          <div className="flex flex-col items-center text-center">
            <div className="p-4 bg-emerald-500/20 text-emerald-400 rounded-2xl mb-4 border border-emerald-500/30 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <Camera className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold text-white">Mode Terrain</h3>
            <p className="text-xs text-emerald-300 mt-1">Constats visuels & audio</p>
          </div>
        </div>

        <div onClick={onNewAnalysis} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-400 transition-all cursor-pointer group">
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Search className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Solvabilité</h3>
              <p className="text-sm text-slate-500">Diagnostic IA</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Évaluez les chances de succès d'une saisie.
          </p>
        </div>

        <div onClick={() => onChangeView(ViewState.RESEARCH)} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group">
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Globe className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Veille</h3>
              <p className="text-sm text-slate-500">Recherche Web IA</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Vérifiez lois et décrets en temps réel.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
          <div className="flex items-center space-x-4">
            <h3 className="font-bold text-slate-800 flex items-center">
              <Clock className="h-5 w-5 mr-2 text-slate-400" />
              Archives Dossiers
            </h3>
            <div className="flex bg-white border border-slate-200 rounded-lg p-1">
              {['ALL', 'DOC', 'ANALYSIS', 'RESEARCH', 'FIELD'].map((t) => (
                <button 
                  key={t}
                  onClick={() => setFilter(t as any)} 
                  className={`px-3 py-1 text-[10px] uppercase font-black rounded transition-all ${filter === t ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  {t === 'ALL' ? 'Tout' : t === 'DOC' ? 'Actes' : t === 'ANALYSIS' ? 'Solva' : t === 'RESEARCH' ? 'Veille' : 'Terrain'}
                </button>
              ))}
            </div>
          </div>
          <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{filteredHistory.length} éléments</span>
        </div>
        
        <div className="divide-y divide-slate-100">
          {filteredHistory.length > 0 ? filteredHistory.map((item) => (
            <div key={item.id} className="group px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center space-x-4">
                <div className={`p-2 rounded-lg ${
                  item.itemType === 'DOC' ? 'bg-blue-50 text-blue-600' : 
                  item.itemType === 'ANALYSIS' ? 'bg-emerald-50 text-emerald-600' :
                  item.itemType === 'RESEARCH' ? 'bg-amber-50 text-amber-600' :
                  'bg-slate-100 text-slate-800'
                }`}>
                  {item.itemType === 'DOC' ? <FileCheck className="h-5 w-5" /> : 
                   item.itemType === 'ANALYSIS' ? <Search className="h-5 w-5" /> : 
                   item.itemType === 'RESEARCH' ? <Globe className="h-5 w-5" /> :
                   <Camera className="h-5 w-5" />}
                </div>
                <div className="flex items-center space-x-3">
                  {item.imageUrl && <img src={item.imageUrl} className="w-10 h-10 rounded-lg object-cover border-2 border-white shadow-sm" />}
                  <div>
                    <div className="font-bold text-sm text-slate-800 truncate max-w-[200px] md:max-w-md">{item.parties}</div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                      <span className="text-blue-600">{item.type}</span> • {item.reference}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-[10px] font-bold text-slate-400 mr-2 hidden md:block uppercase">{item.date}</span>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => onRestoreItem(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg shadow-sm bg-white border border-slate-100" title="Ouvrir"><RotateCcw className="h-4 w-4" /></button>
                  <button onClick={() => onDeleteItem(item.id)} className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-100 bg-white shadow-sm" title="Supprimer"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          )) : (
            <div className="px-6 py-20 text-center text-slate-400 flex flex-col items-center">
              <ListFilter className="h-12 w-12 mb-4 opacity-10" />
              <p className="font-bold text-sm">Aucune archive disponible dans cette catégorie.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
