
import React, { useState, useEffect, useRef } from 'react';
import { BailiffProfile } from '../types';
import { Save, Building, User, MapPin, Phone, CreditCard, Download, Upload, AlertCircle, CloudSync, RefreshCw, CheckCircle, Database, Terminal, Copy, Globe } from 'lucide-react';
import { saveToCloud, restoreFromCloud, checkDatabaseConnection } from '../services/supabaseService';

interface SettingsProps {
  currentProfile: BailiffProfile;
  onSave: (profile: BailiffProfile) => void;
}

const Settings: React.FC<SettingsProps> = ({ currentProfile, onSave }) => {
  const [profile, setProfile] = useState<BailiffProfile>(currentProfile);
  const [saved, setSaved] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [dbStatus, setDbStatus] = useState<{ status: string, message: string } | null>(null);
  const [cloudMessage, setCloudMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const SQL_SCHEMA = `-- Copiez ce code dans l'éditeur SQL de Supabase :
CREATE TABLE IF NOT EXISTS backups (
  id TEXT PRIMARY KEY,
  profile JSONB,
  history JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Désactiver RLS pour un accès simplifié (Étude privée)
ALTER TABLE backups DISABLE ROW LEVEL SECURITY;`;

  useEffect(() => {
    setProfile(currentProfile);
    checkStatus();
  }, [currentProfile]);

  const checkStatus = async () => {
    setDbStatus(null);
    const status = await checkDatabaseConnection();
    setDbStatus(status);
  };

  const copySQL = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    alert("Script SQL copié !");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
    setSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleCloudSync = async () => {
    setCloudSyncing(true);
    setCloudMessage(null);
    try {
      const history = JSON.parse(localStorage.getItem('huissierTech_history') || '[]');
      await saveToCloud(profile, history);
      setCloudMessage({ text: "Données synchronisées avec succès !", type: 'success' });
      checkStatus();
    } catch (err: any) {
      setCloudMessage({ text: err.message, type: 'error' });
    } finally {
      setCloudSyncing(false);
      setTimeout(() => setCloudMessage(null), 8000);
    }
  };

  const handleCloudRestore = async () => {
    if (!confirm("Attention : Cela écrasera vos données locales par celles du cloud. Continuer ?")) return;
    setCloudSyncing(true);
    try {
      const data = await restoreFromCloud();
      if (data) {
        localStorage.setItem('huissierTech_profile', JSON.stringify(data.profile));
        localStorage.setItem('huissierTech_history', JSON.stringify(data.history));
        alert("Restauration Cloud réussie ! L'application va redémarrer.");
        window.location.reload();
      } else {
        alert("Aucune sauvegarde trouvée sur le serveur.");
      }
    } catch (err: any) {
      alert("Erreur de restauration : " + err.message);
    } finally {
      setCloudSyncing(false);
    }
  };

  const handleExport = () => {
    const data = { profile: localStorage.getItem('huissierTech_profile'), history: localStorage.getItem('huissierTech_history') };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `huissiertech_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.profile) localStorage.setItem('huissierTech_profile', data.profile);
        if (data.history) localStorage.setItem('huissierTech_history', data.history);
        window.location.reload();
      } catch (err) { alert("Fichier JSON invalide."); }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header Profile */}
      <div className="bg-slate-900 rounded-xl p-8 text-white shadow-lg border-b-4 border-blue-500 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <Building className="mr-3 h-8 w-8 text-blue-400" />
            Configuration de l'Étude
          </h2>
          <p className="text-slate-400 mt-2 text-sm">Identité juridique et serveur de données.</p>
        </div>
        <div className="hidden md:block">
           <div className={`flex items-center space-x-2 px-4 py-2 rounded-full text-[10px] font-bold border transition-colors ${
             dbStatus?.status === 'online' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 
             dbStatus?.status === 'table_missing' ? 'bg-amber-500/10 border-amber-500/50 text-amber-400' :
             'bg-red-500/10 border-red-500/50 text-red-400'
           }`}>
             <Database className="h-3 w-3" />
             <span className="truncate max-w-[150px]">{dbStatus?.message || 'Connexion...'}</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulaire Profile */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Nom de l'Huissier</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input type="text" name="nom" value={profile.nom} onChange={handleChange} className="w-full rounded-lg border-slate-300 border pl-10 p-2.5 text-sm focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Titre</label>
                  <input type="text" name="titre" value={profile.titre} onChange={handleChange} className="w-full rounded-lg border-slate-300 border p-2.5 text-sm" />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Adresse</label>
                  <input type="text" name="adresse" value={profile.adresse} onChange={handleChange} className="w-full rounded-lg border-slate-300 border p-2.5 text-sm" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                {saved && <span className="text-emerald-600 text-sm font-bold animate-pulse">✓ Enregistré localement</span>}
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition-all flex items-center shadow-md">
                  <Save className="h-4 w-4 mr-2" /> Enregistrer le profil
                </button>
              </div>
            </form>
          </div>

          {/* Sync Box */}
          <div className="bg-blue-600 rounded-xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-2 flex items-center">
                <CloudSync className="mr-2 h-5 w-5" />
                Synchronisation Cloud Actoire
              </h3>
              <p className="text-blue-100 text-xs mb-6">Sécurisez vos dossiers sur le serveur Supabase pour un accès multi-postes.</p>
              <div className="flex flex-wrap gap-3">
                <button onClick={handleCloudSync} disabled={cloudSyncing} className="bg-white text-blue-700 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-tight hover:bg-blue-50 flex items-center shadow-lg disabled:opacity-50">
                  {cloudSyncing ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <CloudSync className="h-4 w-4 mr-2" />}
                  Sauvegarder Cloud
                </button>
                <button onClick={handleCloudRestore} disabled={cloudSyncing} className="bg-blue-800/50 text-white border border-blue-400/50 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-tight hover:bg-blue-800 flex items-center disabled:opacity-50">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Restaurer Cloud
                </button>
              </div>
              {cloudMessage && (
                <div className={`mt-4 p-3 rounded-lg text-[11px] font-bold border ${
                  cloudMessage.type === 'success' ? 'bg-emerald-500 border-emerald-400' : 'bg-red-500 border-red-400'
                }`}>
                  <div className="flex items-start">
                    <AlertCircle className="h-3 w-3 mr-2 shrink-0 mt-0.5" />
                    <span>{cloudMessage.text}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-y-8 translate-x-8 blur-2xl"></div>
          </div>
        </div>

        {/* Database Control Panel */}
        <div className="space-y-6">
           <div className="bg-slate-800 rounded-xl border border-slate-700 p-5 shadow-lg">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-white font-bold text-sm flex items-center">
                 <Terminal className="h-4 w-4 mr-2 text-blue-400" />
                 Diagnostic SQL
               </h3>
               <button onClick={checkStatus} className="text-slate-400 hover:text-white transition-colors">
                 <RefreshCw className="h-3 w-3" />
               </button>
             </div>
             
             {dbStatus?.status === 'error' && dbStatus.message.includes('Failed to fetch') && (
               <div className="mb-4 bg-red-900/40 border border-red-500/50 p-3 rounded-lg space-y-2">
                 <div className="flex items-start space-x-2">
                    <Globe className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-red-100 font-bold">Problème de connexion au serveur.</p>
                 </div>
                 <p className="text-[9px] text-red-200 leading-tight">Vérifiez que l'URL du projet et la clé API dans services/supabaseService.ts sont valides et que votre réseau autorise les requêtes vers supabase.co.</p>
               </div>
             )}

             {dbStatus?.status === 'table_missing' && (
               <div className="mb-4 bg-amber-900/30 border border-amber-500/50 p-3 rounded-lg flex items-start space-x-3">
                 <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                 <p className="text-[10px] text-amber-100">La table 'backups' est absente de votre projet Supabase.</p>
               </div>
             )}

             <div className="relative group">
               <div className="bg-slate-950 rounded-lg p-3 text-[10px] font-mono text-blue-300 overflow-x-auto max-h-48 border border-slate-700">
                 <pre>{SQL_SCHEMA}</pre>
               </div>
               <button 
                onClick={copySQL}
                className="absolute top-2 right-2 bg-slate-800 p-1.5 rounded-md text-slate-400 hover:text-white border border-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"
               >
                 <Copy className="h-3 w-3" />
               </button>
             </div>

             <div className="mt-4 space-y-2">
                <a href="https://supabase.com/dashboard/project/tneopdgrlhwslmsvukdd/sql" target="_blank" rel="noreferrer" className="block text-center bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg text-[10px] font-bold transition-all">
                  Ouvrir l'Éditeur SQL
                </a>
             </div>
           </div>

           <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
             <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center">
               <Download className="h-4 w-4 mr-2 text-slate-400" />
               Archives Locales
             </h3>
             <div className="space-y-3">
                <button onClick={handleExport} className="w-full flex items-center justify-center space-x-2 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100">
                  <Download className="h-3 w-3" />
                  <span>Exporter .JSON</span>
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center space-x-2 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50">
                  <Upload className="h-3 w-3" />
                  <span>Importer .JSON</span>
                </button>
                <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json" />
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
