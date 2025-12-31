
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import DocumentGenerator from './components/DocumentGenerator';
import SolvencyAnalyzer from './components/SolvencyAnalyzer';
import LegalResearch from './components/LegalResearch';
import FieldMode from './components/FieldMode';
import Settings from './components/Settings';
import { ViewState, BailiffProfile, HistoryItem } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null);
  
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('huissierTech_history');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [bailiffProfile, setBailiffProfile] = useState<BailiffProfile>(() => {
    const saved = localStorage.getItem('huissierTech_profile');
    return saved ? JSON.parse(saved) : {
      nom: '', titre: '', adresse: '', telephone: '', email: '', bancaire: '', ville: ''
    };
  });

  useEffect(() => {
    localStorage.setItem('huissierTech_history', JSON.stringify(history));
  }, [history]);

  const handleSaveToHistory = (item: any) => {
    const newItem: HistoryItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleString('fr-FR'),
      itemType: item.itemType || 'DOC'
    };
    setHistory(prev => [newItem, ...prev.filter(h => h.id !== item.id && (h.reference !== item.reference || h.itemType !== item.itemType))].slice(0, 100));
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleRestoreItem = (item: HistoryItem) => {
    setSelectedHistoryItem(item);
    if (item.itemType === 'ANALYSIS') setCurrentView(ViewState.ANALYZER);
    else if (item.itemType === 'RESEARCH') setCurrentView(ViewState.RESEARCH);
    else if (item.itemType === 'FIELD') setCurrentView(ViewState.FIELD);
    else setCurrentView(ViewState.GENERATOR);
  };

  const handleNewDocument = () => {
    setSelectedHistoryItem(null);
    setCurrentView(ViewState.GENERATOR);
  };

  const handleNewAnalysis = () => {
    setSelectedHistoryItem(null);
    setCurrentView(ViewState.ANALYZER);
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return (
          <Dashboard 
            history={history} 
            onChangeView={setCurrentView} 
            onRestoreItem={handleRestoreItem}
            onDeleteItem={handleDeleteHistoryItem}
            onNewDocument={handleNewDocument}
            onNewAnalysis={handleNewAnalysis}
          />
        );
      case ViewState.GENERATOR:
        return (
          <DocumentGenerator 
            bailiffProfile={bailiffProfile} 
            onSaveDocument={handleSaveToHistory}
            onNavigateSettings={() => setCurrentView(ViewState.SETTINGS)}
            onBack={() => setCurrentView(ViewState.DASHBOARD)}
            initialHistoryItem={selectedHistoryItem}
          />
        );
      case ViewState.ANALYZER:
        return (
          <SolvencyAnalyzer 
            onSaveAnalysis={handleSaveToHistory}
            initialItem={selectedHistoryItem}
            onBack={() => setCurrentView(ViewState.DASHBOARD)}
          />
        );
      case ViewState.RESEARCH:
        return (
          <LegalResearch 
            onSaveResearch={handleSaveToHistory}
            initialItem={selectedHistoryItem}
            onBack={() => setCurrentView(ViewState.DASHBOARD)}
          />
        );
      case ViewState.FIELD:
        return (
          <FieldMode 
            onSaveObservation={handleSaveToHistory}
            initialItem={selectedHistoryItem}
            onBack={() => setCurrentView(ViewState.DASHBOARD)}
          />
        );
      case ViewState.SETTINGS:
        return (
          <Settings 
            currentProfile={bailiffProfile} 
            onSave={(p) => {
              setBailiffProfile(p);
              localStorage.setItem('huissierTech_profile', JSON.stringify(p));
            }} 
          />
        );
      default:
        return <Dashboard history={history} onChangeView={setCurrentView} onRestoreItem={handleRestoreItem} onDeleteItem={handleDeleteHistoryItem} onNewDocument={handleNewDocument} onNewAnalysis={handleNewAnalysis} />;
    }
  };

  return (
    <Layout currentView={currentView} onChangeView={setCurrentView}>
      {renderContent()}
    </Layout>
  );
};

export default App;
