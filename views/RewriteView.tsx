
import React, { useState, useEffect } from 'react';
import { rewriteTextAcademic, analyzeTextWithGrounding } from '../services/geminiService';
import { RewriteResult, AnalysisResult } from '../types';
import { Button, Card, Spinner, Badge } from '../components/ui';
import { 
  ArrowRightIcon, 
  DocumentDuplicateIcon, 
  AdjustmentsHorizontalIcon, 
  BookmarkIcon, 
  BoltIcon, 
  CheckIcon, 
  ShieldCheckIcon, 
  ExclamationTriangleIcon,
  ClockIcon,
  TrashIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

const RewriteView: React.FC = () => {
  const [text, setText] = useState('');
  const [tone, setTone] = useState('Académico Estándar');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<RewriteResult | null>(null);
  const [uniquenessResult, setUniquenessResult] = useState<AnalysisResult | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [savedRewrites, setSavedRewrites] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('saved_rewrites');
    if (saved) {
      setSavedRewrites(JSON.parse(saved));
    }
  }, []);

  const handleRewrite = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    setUniquenessResult(null);
    try {
      const data = await rewriteTextAcademic(text, tone);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Error al reescribir el texto.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.rewrittenText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSave = () => {
    if (!result) return;
    const newItem = {
      id: Date.now(),
      original: result.originalText,
      rewritten: result.rewrittenText,
      tone: tone,
      date: new Date().toLocaleDateString()
    };
    const updated = [newItem, ...savedRewrites];
    setSavedRewrites(updated);
    localStorage.setItem('saved_rewrites', JSON.stringify(updated));
    alert("Texto guardado en el historial.");
  };

  const handleDelete = (id: number) => {
    const updated = savedRewrites.filter(item => item.id !== id);
    setSavedRewrites(updated);
    localStorage.setItem('saved_rewrites', JSON.stringify(updated));
  };

  const loadSaved = (item: any) => {
    setText(item.original);
    setResult({
      originalText: item.original,
      rewrittenText: item.rewritten,
      changesNote: "Cargado del historial"
    });
    setTone(item.tone);
    setShowHistory(false);
  };

  const handleVerifyOriginality = async () => {
    if (!result) return;
    setVerifying(true);
    try {
      const analysis = await analyzeTextWithGrounding(result.rewrittenText);
      setUniquenessResult(analysis);
    } catch (e) {
      console.error(e);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto relative">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Reescritura Académica</h2>
          <p className="text-slate-500 mt-2 text-lg">Mejora la fluidez, eleva el tono y asegura la originalidad de tus textos.</p>
        </div>
        <Button onClick={() => setShowHistory(true)} variant="outline" className="flex items-center">
          <ClockIcon className="h-5 w-5 mr-2" /> Historial Guardado
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Column */}
        <div className="space-y-6">
          <Card 
            title="Texto Original" 
            className="h-full border-t-4 border-t-emerald-500"
            action={
              <div className="flex items-center space-x-2">
                 <AdjustmentsHorizontalIcon className="h-4 w-4 text-slate-400" />
                 <select 
                   value={tone} 
                   onChange={(e) => setTone(e.target.value)}
                   className="text-xs border-none bg-transparent focus:ring-0 text-slate-600 font-medium cursor-pointer"
                 >
                   <option value="Académico Estándar">Académico Estándar</option>
                   <option value="Formal y Sofisticado">Formal y Sofisticado</option>
                   <option value="Claro y Conciso">Claro y Conciso</option>
                   <option value="Explicativo y Didáctico">Explicativo y Didáctico</option>
                 </select>
              </div>
            }
          >
            <textarea
              className="w-full h-96 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 resize-none text-base leading-relaxed bg-slate-50/50 placeholder:text-slate-400 transition-all"
              placeholder="Pega aquí el texto que deseas reescribir..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="mt-6">
              <Button 
                onClick={handleRewrite} 
                disabled={loading || !text.trim()} 
                className="w-full flex justify-center items-center py-3 shadow-lg"
              >
                {loading ? <Spinner /> : <><BoltIcon className="h-5 w-5 mr-2" /> Reescribir Texto</>}
              </Button>
            </div>
          </Card>
        </div>

        {/* Output Column */}
        <div className="space-y-6">
          {result ? (
            <div className="space-y-6 animate-fade-in-up">
              <Card 
                title="Resultado Generado" 
                className="bg-white border-t-4 border-t-emerald-600 relative overflow-visible"
                action={
                  <div className="flex space-x-2">
                     <button onClick={handleSave} className="text-slate-400 hover:text-emerald-600 transition-colors" title="Guardar">
                        <BookmarkIcon className="h-5 w-5" />
                     </button>
                     <button onClick={handleCopy} className="text-slate-400 hover:text-emerald-600 transition-colors" title="Copiar">
                        {copied ? <CheckIcon className="h-5 w-5 text-emerald-600" /> : <DocumentDuplicateIcon className="h-5 w-5" />}
                     </button>
                  </div>
                }
              >
                <div className="relative group">
                   <div className="p-4 bg-emerald-50/30 rounded-xl border border-emerald-100 min-h-[24rem]">
                      <p className="text-slate-800 leading-relaxed text-lg whitespace-pre-wrap">
                        {result.rewrittenText}
                      </p>
                   </div>
                   
                   {/* Floating Copy Button inside text area */}
                   <button 
                      onClick={handleCopy}
                      className="absolute top-2 right-2 bg-white/90 backdrop-blur shadow-sm border border-slate-200 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:text-emerald-600"
                   >
                      {copied ? <CheckIcon className="h-4 w-4" /> : <DocumentDuplicateIcon className="h-4 w-4" />}
                   </button>
                </div>

                <div className="mt-4 flex items-start text-xs text-slate-500 bg-slate-50 p-3 rounded-lg">
                   <span className="font-bold mr-1 text-emerald-600">Cambios:</span> {result.changesNote}
                </div>
              </Card>

              {/* Uniqueness Check Module */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                 <div>
                    <h4 className="font-bold text-slate-800 flex items-center">
                       <ShieldCheckIcon className="h-5 w-5 text-emerald-500 mr-2" /> Verificación de Unicidad Web
                    </h4>
                    <p className="text-sm text-slate-500 mt-1">
                       Confirma que este texto generado no existe en internet.
                    </p>
                 </div>
                 
                 {!uniquenessResult ? (
                    <Button onClick={handleVerifyOriginality} variant="outline" disabled={verifying}>
                       {verifying ? <Spinner /> : 'Verificar Ahora'}
                    </Button>
                 ) : (
                    <div className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center ${
                       uniquenessResult.similarityScore < 5 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                       {uniquenessResult.similarityScore < 5 ? (
                          <><CheckCircleIcon className="h-5 w-5 mr-2" /> 100% Único</>
                       ) : (
                          <><ExclamationTriangleIcon className="h-5 w-5 mr-2" /> {uniquenessResult.similarityScore}% Coincidencia</>
                       )}
                    </div>
                 )}
              </div>
            </div>
          ) : (
             <div className="h-full bg-slate-100/50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center text-slate-400">
                <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                   <ArrowRightIcon className="h-8 w-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-medium text-slate-600">Esperando texto</h3>
                <p className="text-sm mt-2 max-w-xs">El texto reescrito aparecerá aquí listo para usar.</p>
             </div>
          )}
        </div>
      </div>

      {/* History Sidebar/Drawer */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setShowHistory(false)}></div>
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto animate-slide-in-right">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">Historial Guardado</h3>
                <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-slate-100 rounded-full">
                   <XMarkIcon className="h-6 w-6 text-slate-500" />
                </button>
             </div>
             
             {savedRewrites.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                   <BookmarkIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                   <p>No tienes textos guardados.</p>
                </div>
             ) : (
                <div className="space-y-4">
                   {savedRewrites.map((item) => (
                      <div key={item.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-emerald-200 transition-colors group">
                         <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded">{item.tone}</span>
                            <span className="text-xs text-slate-400">{item.date}</span>
                         </div>
                         <p className="text-sm text-slate-700 line-clamp-3 mb-3">
                            {item.rewritten}
                         </p>
                         <div className="flex space-x-2">
                            <Button onClick={() => loadSaved(item)} variant="secondary" className="text-xs py-1.5 px-3 flex-1">
                               Cargar
                            </Button>
                            <button onClick={() => handleDelete(item.id)} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors">
                               <TrashIcon className="h-4 w-4" />
                            </button>
                         </div>
                      </div>
                   ))}
                </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RewriteView;
