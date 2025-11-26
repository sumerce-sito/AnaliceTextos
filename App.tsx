
import React, { useState } from 'react';
import { 
  ClipboardDocumentCheckIcon, 
  PencilSquareIcon, 
  ArrowsRightLeftIcon, 
  SparklesIcon,
  BookOpenIcon,
  DocumentTextIcon,
  SpeakerWaveIcon
} from '@heroicons/react/24/outline';
import AnalyzeView from './views/AnalyzeView';
import RewriteView from './views/RewriteView';
import CompareView from './views/CompareView';
import CitationsView from './views/CitationsView';
import SummarizeView from './views/SummarizeView';
import ToneView from './views/ToneView';

enum AppMode {
  ANALYZE = 'analyze',
  REWRITE = 'rewrite',
  COMPARE = 'compare',
  CITATIONS = 'citations',
  SUMMARIZE = 'summarize',
  TONE = 'tone'
}

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.ANALYZE);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-72 bg-slate-900 text-white flex-shrink-0 md:h-screen sticky top-0 z-30 md:flex md:flex-col shadow-2xl transition-all duration-300">
        <div className="p-8 border-b border-slate-800/50 flex items-center space-x-4 bg-slate-900 overflow-hidden relative">
           {/* Ambient Glow for Logo */}
           <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

           {/* Special Generated Logo */}
           <div className="relative flex-shrink-0 group">
              <div className="absolute inset-0 bg-emerald-500 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 rounded-full"></div>
              <svg className="relative h-12 w-12 drop-shadow-2xl overflow-visible" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="neuralGradient" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                
                {/* Outer Ring - Rotating */}
                <g className="animate-[spin_12s_linear_infinite] origin-center">
                  <path d="M50 10 A40 40 0 0 1 90 50" stroke="url(#neuralGradient)" strokeWidth="2" strokeLinecap="round" />
                  <path d="M50 90 A40 40 0 0 1 10 50" stroke="url(#neuralGradient)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
                  <circle cx="90" cy="50" r="3" fill="#34d399" />
                  <circle cx="10" cy="50" r="3" fill="#059669" />
                </g>

                {/* Inner Hexagon Structure */}
                <path d="M50 25 L71.65 37.5 V62.5 L50 75 L28.35 62.5 V37.5 Z" stroke="#10b981" strokeWidth="1.5" fill="rgba(30, 41, 59, 0.6)" />
                
                {/* Core Neural Connections */}
                <path d="M50 35 L50 65 M35 57.5 L65 42.5 M35 42.5 L65 57.5" stroke="#6ee7b7" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
                
                {/* Central AI Spark */}
                <circle cx="50" cy="50" r="6" fill="#fff" filter="url(#glow)">
                   <animate attributeName="r" values="6;7;6" dur="2s" repeatCount="indefinite" />
                   <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite" />
                </circle>
              </svg>
           </div>

          <div className="relative z-10">
            <h1 className="font-bold text-xl tracking-tight text-white leading-none">Originality AI</h1>
            <p className="text-[10px] text-emerald-400 font-bold tracking-[0.2em] mt-1 uppercase">Academic Suite</p>
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-6 space-y-3">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Herramientas</div>
          
          <button
            onClick={() => setActiveMode(AppMode.ANALYZE)}
            className={`w-full group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 border border-transparent ${
              activeMode === AppMode.ANALYZE 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 border-emerald-500/50' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 hover:translate-x-1'
            }`}
          >
            <ClipboardDocumentCheckIcon className={`h-5 w-5 transition-colors ${activeMode === AppMode.ANALYZE ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'}`} />
            <span className="font-medium">Analizar & Reporte</span>
          </button>

          <button
            onClick={() => setActiveMode(AppMode.REWRITE)}
            className={`w-full group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 border border-transparent ${
              activeMode === AppMode.REWRITE 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 border-emerald-500/50' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 hover:translate-x-1'
            }`}
          >
            <PencilSquareIcon className={`h-5 w-5 transition-colors ${activeMode === AppMode.REWRITE ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'}`} />
            <span className="font-medium">Reescritura Académica</span>
          </button>

          <button
            onClick={() => setActiveMode(AppMode.SUMMARIZE)}
            className={`w-full group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 border border-transparent ${
              activeMode === AppMode.SUMMARIZE 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 border-emerald-500/50' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 hover:translate-x-1'
            }`}
          >
            <DocumentTextIcon className={`h-5 w-5 transition-colors ${activeMode === AppMode.SUMMARIZE ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'}`} />
            <span className="font-medium">Resumidor Inteligente</span>
          </button>

          <button
            onClick={() => setActiveMode(AppMode.TONE)}
            className={`w-full group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 border border-transparent ${
              activeMode === AppMode.TONE 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 border-emerald-500/50' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 hover:translate-x-1'
            }`}
          >
            <SpeakerWaveIcon className={`h-5 w-5 transition-colors ${activeMode === AppMode.TONE ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'}`} />
            <span className="font-medium">Analizador de Tono</span>
          </button>

          <button
            onClick={() => setActiveMode(AppMode.COMPARE)}
            className={`w-full group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 border border-transparent ${
              activeMode === AppMode.COMPARE 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 border-emerald-500/50' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 hover:translate-x-1'
            }`}
          >
            <ArrowsRightLeftIcon className={`h-5 w-5 transition-colors ${activeMode === AppMode.COMPARE ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'}`} />
            <span className="font-medium">Comparar Textos</span>
          </button>

          <button
            onClick={() => setActiveMode(AppMode.CITATIONS)}
            className={`w-full group flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 border border-transparent ${
              activeMode === AppMode.CITATIONS 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 border-emerald-500/50' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 hover:translate-x-1'
            }`}
          >
            <BookOpenIcon className={`h-5 w-5 transition-colors ${activeMode === AppMode.CITATIONS ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'}`} />
            <span className="font-medium">Gestor de Citas</span>
          </button>
        </nav>

        <div className="p-6 border-t border-slate-800/50 bg-slate-900">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center space-x-3 mb-2">
              <SparklesIcon className="h-5 w-5 text-emerald-400" />
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Versión Pro</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sistema potenciado por Gemini 2.5 para análisis profundo y generación de contenido académico.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen relative bg-slate-50">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-soft-light"></div>
        <div className="p-6 md:p-12 max-w-7xl mx-auto relative z-10">
          {activeMode === AppMode.ANALYZE && <AnalyzeView />}
          {activeMode === AppMode.REWRITE && <RewriteView />}
          {activeMode === AppMode.COMPARE && <CompareView />}
          {activeMode === AppMode.CITATIONS && <CitationsView />}
          {activeMode === AppMode.SUMMARIZE && <SummarizeView />}
          {activeMode === AppMode.TONE && <ToneView />}
        </div>
      </main>
    </div>
  );
};

export default App;
