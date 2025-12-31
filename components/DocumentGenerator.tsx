
import React, { useState, useEffect } from 'react';
import { DocumentType, Country, DocumentRequest, BailiffProfile, HistoryItem } from '../types';
import { generateLegalDocument } from '../services/geminiService';
import { Loader2, Download, Copy, RefreshCw, AlertTriangle, FileText, Settings, Printer, Edit3, Save, ArrowLeft, CheckCircle2 } from 'lucide-react';
import LegalTextRenderer from './LegalTextRenderer';

interface DocumentGeneratorProps {
    bailiffProfile: BailiffProfile;
    onSaveDocument: (item: any) => void;
    onNavigateSettings: () => void;
    onBack: () => void;
    initialHistoryItem: HistoryItem | null;
}

const DocumentGenerator: React.FC<DocumentGeneratorProps> = ({ 
  bailiffProfile, 
  onSaveDocument, 
  onNavigateSettings, 
  onBack, 
  initialHistoryItem 
}) => {
  // Fix: Correctly typed initialization of formData from initialHistoryItem
  const [formData, setFormData] = useState<DocumentRequest>(() => {
    if (initialHistoryItem?.itemType === 'DOC' && initialHistoryItem.formData) {
      return (initialHistoryItem.formData as DocumentRequest);
    }
    return {
      type: DocumentType.SIGNIFICATION,
      country: Country.CONGO,
      requerant: '',
      destinataire: '',
      referenceDossier: '',
      details: '',
    };
  });

  const [generatedDoc, setGeneratedDoc] = useState<string>(initialHistoryItem?.content || '');
  const [isEditing, setIsEditing] = useState(false);
  const [editableText, setEditableText] = useState(initialHistoryItem?.content || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState(false);

  // Auto-save brouillon uniquement si ce n'est pas une restauration
  useEffect(() => {
    if (!initialHistoryItem) {
      const draft = { formData, content: generatedDoc, editableText };
      localStorage.setItem('huissierTech_doc_draft', JSON.stringify(draft));
    }
  }, [formData, generatedDoc, editableText, initialHistoryItem]);

  // Charger brouillon au montage
  useEffect(() => {
    if (!initialHistoryItem) {
      const savedDraft = localStorage.getItem('huissierTech_doc_draft');
      if (savedDraft) {
        const { formData: fd, content: c, editableText: et } = JSON.parse(savedDraft);
        // On ne remplit que si les champs actuels sont vides pour ne pas écraser une saisie fraîche
        if (!formData.requerant) setFormData(fd);
        if (!generatedDoc) setGeneratedDoc(c);
        if (!editableText) setEditableText(et);
      }
    }
  }, []);

  // Fix: Handle restoration logic with proper type narrowing for DocumentRequest
  useEffect(() => {
    if (initialHistoryItem && initialHistoryItem.itemType === 'DOC' && initialHistoryItem.formData) {
      const data = initialHistoryItem.formData as DocumentRequest;
      setFormData({
        type: data.type || DocumentType.SIGNIFICATION,
        country: data.country || Country.CONGO,
        requerant: data.requerant || initialHistoryItem.parties.split(' c/ ')[0] || '',
        destinataire: data.destinataire || initialHistoryItem.parties.split(' c/ ')[1] || '',
        referenceDossier: data.referenceDossier || initialHistoryItem.reference,
        details: data.details || '',
      });
      setGeneratedDoc(initialHistoryItem.content);
      setEditableText(initialHistoryItem.content);
    }
  }, [initialHistoryItem]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleManualSave = () => {
    onSaveDocument({
      type: formData.type,
      reference: formData.referenceDossier,
      parties: `${formData.requerant} c/ ${formData.destinataire}`,
      content: editableText || generatedDoc,
      formData: formData,
      itemType: 'DOC'
    });
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setGeneratedDoc('');
    setIsEditing(false);
    try {
      const result = await generateLegalDocument(formData, bailiffProfile);
      setGeneratedDoc(result);
      setEditableText(result);
      
      onSaveDocument({
        type: formData.type,
        reference: formData.referenceDossier,
        parties: `${formData.requerant} c/ ${formData.destinataire}`,
        content: result,
        formData: formData,
        itemType: 'DOC'
      });
    } catch (err) {
      setError("Erreur lors de la rédaction. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const textToDownload = isEditing ? editableText : generatedDoc;
    if (!textToDownload) return;
    
    const htmlContent = textToDownload
      .split('\n')
      .map(line => {
        if (line.startsWith('# ')) return `<h1 style="text-align:center; text-transform:uppercase; border-bottom: 2px solid black; padding-bottom: 10px;">${line.substring(2).replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</h1>`;
        if (line.startsWith('## ')) return `<h2 style="text-transform:uppercase; margin-top: 20px;">${line.substring(3).replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</h2>`;
        if (line.startsWith('- ')) return `<li>${line.substring(2).replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</li>`;
        if (line.trim() === '---') return `<hr>`;
        return `<p style="text-align:justify;">${line.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</p>`;
      })
      .join('');

    const fullHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset="utf-8"><title>Export HuissierTech</title></head>
        <body style="font-family:'Times New Roman', serif; font-size:12pt; margin: 1in;">
          ${htmlContent}
        </body>
      </html>
    `;
    
    const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ACTE_${formData.referenceDossier}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center no-print">
        <button onClick={onBack} className="flex items-center text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour au Tableau de bord
        </button>
        <div className="flex items-center text-[10px] text-slate-400 uppercase font-bold tracking-widest">
           <span className="w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></span>
           Protection active des données locales
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-fit print:hidden">
          <div className="flex justify-between items-start mb-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center">
                <span className="bg-blue-100 text-blue-700 p-2 rounded-lg mr-3">1</span>
                {initialHistoryItem ? 'Reprise de l\'Acte' : 'Rédaction de l\'Acte'}
              </h2>
          </div>
          
          <form onSubmit={handleGenerate} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Type d'acte</label>
                <select name="type" value={formData.type} onChange={handleInputChange} className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-2 focus:ring-blue-500">
                  {Object.values(DocumentType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Juridiction</label>
                <select name="country" value={formData.country} onChange={handleInputChange} className="w-full rounded-lg border-slate-300 border p-2.5 text-sm focus:ring-2 focus:ring-blue-500">
                  {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Requérant</label>
                  <input type="text" name="requerant" value={formData.requerant} onChange={handleInputChange} placeholder="Demandeur" required className="w-full rounded-lg border-slate-300 border p-2.5 text-sm" />
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Destinataire</label>
                  <input type="text" name="destinataire" value={formData.destinataire} onChange={handleInputChange} placeholder="Défendeur" required className="w-full rounded-lg border-slate-300 border p-2.5 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Référence Dossier</label>
              <input type="text" name="referenceDossier" value={formData.referenceDossier} onChange={handleInputChange} placeholder="Ex: DOS-2024-55" required className="w-full rounded-lg border-slate-300 border p-2.5 text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Instructions complémentaires</label>
              <textarea name="details" value={formData.details} onChange={handleInputChange} rows={4} placeholder="Précisez les faits, les montants, les dates de jugements..." className="w-full rounded-lg border-slate-300 border p-2.5 text-sm" />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center transition-all disabled:opacity-50">
              {loading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <RefreshCw className="h-5 w-5 mr-2" />}
              {initialHistoryItem ? 'Mettre à jour via IA' : 'Lancer la rédaction par IA'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full min-h-[650px] print:border-none print:shadow-none">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl print:hidden">
            <h2 className="text-lg font-semibold text-slate-800">Aperçu & Edition</h2>
            <div className="flex space-x-1 items-center">
              {saveStatus && (
                <span className="text-xs text-green-600 font-bold flex items-center mr-2 animate-fade-in">
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Archivé
                </span>
              )}
              <button 
                onClick={handleManualSave} 
                disabled={!generatedDoc} 
                className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors" 
                title="Archiver cet acte"
              >
                <Save className="h-5 w-5" />
              </button>
              <div className="w-px h-6 bg-slate-200 mx-1"></div>
              <button onClick={() => setIsEditing(!isEditing)} disabled={!generatedDoc} className={`p-2 rounded-md transition-colors ${isEditing ? 'bg-blue-100 text-blue-700' : 'text-slate-500 hover:bg-slate-200'}`} title="Mode Éditeur">
                <Edit3 className="h-5 w-5" />
              </button>
              <button onClick={() => window.print()} disabled={!generatedDoc} className="p-2 text-slate-500 hover:bg-slate-200 rounded-md" title="Imprimer">
                <Printer className="h-5 w-5" />
              </button>
              <button onClick={handleDownload} disabled={!generatedDoc} className="p-2 text-slate-500 hover:bg-slate-200 rounded-md" title="Télécharger .doc">
                <Download className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-6 overflow-auto bg-slate-100 print:bg-white print:p-0">
            {isEditing ? (
              <textarea 
                value={editableText} 
                onChange={(e) => setEditableText(e.target.value)}
                className="w-full h-full p-8 font-serif text-slate-900 border-none focus:ring-0 shadow-inner bg-white min-h-[800px] leading-relaxed resize-none"
              />
            ) : (
              <div id="printable-content" className="bg-white p-8 shadow-sm min-h-[800px] border border-slate-200 print:border-none print:shadow-none">
                {generatedDoc ? (
                  <LegalTextRenderer text={editableText || generatedDoc} />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 py-20">
                    <FileText className="h-16 w-16 mb-4 opacity-20" />
                    <p>Le document apparaîtra ici.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentGenerator;
