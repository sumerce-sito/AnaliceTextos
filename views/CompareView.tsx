
import React, { useState } from 'react';
import { compareTexts } from '../services/geminiService';
import { ComparisonResult } from '../types';
import { Button, Card, Spinner, Badge } from '../components/ui';
import { ArrowsRightLeftIcon, ScaleIcon } from '@heroicons/react/24/outline';

const CompareView: React.FC = () => {
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);

  const handleCompare = async () => {
    if (!textA.trim() || !textB.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await compareTexts(textA, textB);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Error al comparar textos.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
       <header className="border-b border-slate-200 pb-6">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Comparador de Textos</h2>
        <p className="text-slate-500 mt-2 text-lg">Compara dos versiones de un documento para ver similitudes estructurales y semánticas.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        <Card title="Texto Original / Fuente A" className="border-t-4 border-t-emerald-500">
          <textarea
            className="w-full h-80 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 resize-none text-sm leading-relaxed bg-slate-50/50 placeholder:text-slate-400"
            placeholder="Pega el primer texto o la fuente original aquí..."
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
          />
        </Card>

        {/* Floating Action Button for Desktop */}
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
           <div className="bg-white p-2 rounded-full shadow-xl border border-slate-100">
              <ArrowsRightLeftIcon className="h-6 w-6 text-emerald-500" />
           </div>
        </div>

        <Card title="Texto a Comparar / Fuente B" className="border-t-4 border-t-teal-500">
          <textarea
             className="w-full h-80 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 resize-none text-sm leading-relaxed bg-slate-50/50 placeholder:text-slate-400"
            placeholder="Pega el segundo texto o la versión modificada aquí..."
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
          />
        </Card>
      </div>

      <div className="flex justify-center py-4">
         <Button 
            onClick={handleCompare} 
            disabled={loading || !textA || !textB}
            className="w-full md:w-1/3 flex justify-center items-center py-3 text-base shadow-lg"
          >
            {loading ? <><Spinner /> Comparando Textos...</> : <><ScaleIcon className="h-5 w-5 mr-2" /> Analizar Similitud</>}
          </Button>
      </div>

      {result && (
        <div className="animate-fade-in-up">
          <Card className="bg-white border-t-4 border-slate-800 overflow-hidden">
            <div className="flex flex-col md:flex-row">
               {/* Score Section */}
               <div className="md:w-64 bg-slate-50 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-100">
                 <div className="relative">
                   <svg className="h-32 w-32 transform -rotate-90">
                     <circle cx="64" cy="64" r="56" stroke="#e2e8f0" strokeWidth="8" fill="none" />
                     <circle 
                        cx="64" cy="64" r="56" 
                        stroke={result.similarityPercentage > 50 ? '#ef4444' : '#10b981'} 
                        strokeWidth="8" fill="none" 
                        strokeDasharray={351} 
                        strokeDashoffset={351 - (351 * result.similarityPercentage) / 100} 
                        className="transition-all duration-1000 ease-out"
                     />
                   </svg>
                   <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-extrabold text-slate-800">{result.similarityPercentage}%</span>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Similitud</span>
                   </div>
                 </div>
               </div>
               
               {/* Analysis Details */}
               <div className="flex-1 p-8 space-y-6">
                 <div>
                   <h4 className="text-lg font-bold text-slate-900 mb-2">Análisis Comparativo</h4>
                   <p className="text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                      {result.analysis}
                   </p>
                 </div>
                 
                 {result.commonPhrases.length > 0 && (
                   <div>
                     <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-3">Coincidencias Detectadas</h4>
                     <div className="flex flex-wrap gap-2">
                       {result.commonPhrases.map((phrase, idx) => (
                         <span key={idx} className="bg-amber-50 text-amber-800 text-xs font-medium px-3 py-1.5 rounded-lg border border-amber-100/50">
                           "{phrase.length > 60 ? phrase.substring(0, 60) + '...' : phrase}"
                         </span>
                       ))}
                     </div>
                   </div>
                 )}
               </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CompareView;
