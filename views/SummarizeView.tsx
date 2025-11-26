
import React, { useState } from 'react';
import { summarizeText } from '../services/geminiService';
import { SummaryResult } from '../types';
import { Button, Card, Spinner } from '../components/ui';
import { DocumentTextIcon, ListBulletIcon, SparklesIcon, TagIcon } from '@heroicons/react/24/outline';

const SummarizeView: React.FC = () => {
  const [text, setText] = useState('');
  const [format, setFormat] = useState('Ejecutivo (Balanceado)');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SummaryResult | null>(null);

  const handleSummarize = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const data = await summarizeText(text, format);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Error al resumir el texto.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      <header className="border-b border-slate-200 pb-6">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Resumidor Inteligente</h2>
        <p className="text-slate-500 mt-2 text-lg">Extrae las ideas principales, conclusiones y keywords de cualquier texto académico.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input */}
        <div className="space-y-6">
          <Card 
            title="Texto Fuente" 
            className="border-t-4 border-t-emerald-500 h-full"
            action={
              <select 
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="Ejecutivo (Balanceado)">Resumen Ejecutivo</option>
                <option value="Detallado y Extenso">Detallado y Extenso</option>
                <option value="Esquemático (Bullets)">Esquemático (Bullets)</option>
              </select>
            }
          >
            <textarea
              className="w-full h-96 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 resize-none text-base leading-relaxed bg-slate-50/50 placeholder:text-slate-400"
              placeholder="Pega aquí el artículo, paper o notas que deseas resumir..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="mt-4">
              <Button 
                onClick={handleSummarize} 
                disabled={loading || !text.trim()} 
                className="w-full flex justify-center items-center py-3 shadow-lg"
              >
                {loading ? <Spinner /> : <><SparklesIcon className="h-5 w-5 mr-2" /> Generar Resumen</>}
              </Button>
            </div>
          </Card>
        </div>

        {/* Output */}
        <div className="space-y-6">
          {result ? (
            <div className="space-y-6 animate-fade-in-up">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-emerald-600 px-6 py-4 flex items-center">
                  <DocumentTextIcon className="h-6 w-6 text-white mr-2" />
                  <h3 className="text-white font-bold text-lg">Resumen Ejecutivo</h3>
                </div>
                <div className="p-6">
                  <p className="text-slate-700 leading-relaxed text-lg font-medium">
                    {result.executiveSummary}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <Card title="Puntos Clave" className="border-t-4 border-t-amber-400">
                    <ul className="space-y-3">
                      {result.keyPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start">
                           <ListBulletIcon className="h-5 w-5 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
                           <span className="text-sm text-slate-700">{point}</span>
                        </li>
                      ))}
                    </ul>
                 </Card>
                 
                 <div className="space-y-6">
                    <Card title="Conclusión Principal" className="border-t-4 border-t-emerald-500">
                       <p className="text-sm text-slate-700 italic border-l-4 border-emerald-200 pl-3 py-1">
                         "{result.conclusion}"
                       </p>
                    </Card>

                    <Card title="Palabras Clave" className="border-t-4 border-t-cyan-500">
                       <div className="flex flex-wrap gap-2">
                         {result.keywords.map((kw, idx) => (
                           <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-50 text-cyan-700 border border-cyan-100">
                             <TagIcon className="h-3 w-3 mr-1" /> {kw}
                           </span>
                         ))}
                       </div>
                    </Card>
                 </div>
              </div>
            </div>
          ) : (
             <div className="h-full bg-slate-100/50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center text-slate-400">
                <DocumentTextIcon className="h-16 w-16 mb-4 text-slate-300" />
                <h3 className="text-lg font-medium text-slate-600">Esperando contenido</h3>
                <p className="text-sm mt-2 max-w-xs">El resumen estructurado, los puntos clave y las conclusiones aparecerán aquí.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SummarizeView;
