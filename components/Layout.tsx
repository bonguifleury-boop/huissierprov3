import React from 'react';
import { ViewState } from '../types';
import { Scale, FileText, Activity, LayoutDashboard, Menu, X, Settings as SettingsIcon, Cloud, Globe, Camera } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, onChangeView, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { view: ViewState.DASHBOARD, label: 'Tableau de bord', icon: LayoutDashboard },
    { view: ViewState.GENERATOR, label: 'Générateur d\'Actes', icon: FileText },
    { view: ViewState.ANALYZER, label: 'Analyse Solvabilité', icon: Activity },
    { view: ViewState.RESEARCH, label: 'Veille Juridique', icon: Globe },
    { view: ViewState.FIELD, label: 'Mode Terrain', icon: Camera },
  ];

  const bottomItems = [
    { view: ViewState.SETTINGS, label: 'Profil Étude', icon: SettingsIcon },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out
        md:relative md:translate-x-0 flex flex-col shadow-2xl
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <Scale className="h-8 w-8 text-blue-400" />
            <span className="text-xl font-bold tracking-tight">HuissierTech</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden p-1 hover:bg-slate-800 rounded">
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => {
                onChangeView(item.view);
                setIsMobileMenuOpen(false);
              }}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all
                ${currentView === item.view 
                  ? 'bg-blue-600 text-white shadow-lg ring-1 ring-blue-400/50' 
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'}
              `}
            >
              <item.icon className={`h-5 w-5 ${currentView === item.view ? 'text-white' : 'text-slate-400'}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 bg-slate-950 shrink-0">
          <div className="space-y-2 mb-4 border-b border-slate-800 pb-4">
            {bottomItems.map((item) => (
              <button
                key={item.view}
                onClick={() => {
                  onChangeView(item.view);
                  setIsMobileMenuOpen(false);
                }}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                  ${currentView === item.view 
                    ? 'bg-slate-800 text-white' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                `}
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-center space-x-2 text-[10px] text-slate-500 mb-2 font-bold uppercase tracking-widest">
            <Cloud className="h-3 w-3 text-emerald-500" />
            <span>Infrastructure Actoire OK</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 shadow-sm z-10 shrink-0">
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center">
              <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md">
                <Menu className="h-6 w-6" />
              </button>
              <h1 className="text-lg font-bold text-slate-800 md:ml-0 ml-2">
                {navItems.concat(bottomItems).find(i => i.view === currentView)?.label}
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-full border border-emerald-200 shadow-sm">
                STABLE v1.4
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/50">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;