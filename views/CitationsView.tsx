
import React, { useState } from 'react';
import { generateCitation } from '../services/geminiService';
import { CitationResult } from '../types';
import { Button, Card, Spinner } from '../components/ui';
import { BookOpenIcon, PlusIcon, TrashIcon, ClipboardDocumentCheckIcon, DocumentDuplicateIcon } from '@heroicons/react/24/outline';

const CitationsView: React.FC = () => {
  const [input, setInput] = useState('');
  const [style, setStyle] = useState('APA 7.ª edición');
  const [loading, setLoading] = useState(false);
  const [currentCitation, setCurrentCitation] = useState<CitationResult | null>(null);
  const [bibliography, setBibliography] = useState<CitationResult[]>([]);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setCurrentCitation(null);
    try {
      const result = await generateCitation(input, style);
      setCurrentCitation(result);
    } catch (e) {
      console.error(e);
      alert("Error al generar la cita. Intenta ser más específico.");
    } finally {
      setLoading(false);
    }
  };

  const addToBibliography = () => {
    if (currentCitation) {
      setBibliography([...bibliography, currentCitation]);
      setCurrentCitation(null);
      setInput('');
    }
  };

  const removeCitation = (index: number) => {
    const newList = [...bibliography];
    newList.splice(index, 1);
    setBibliography(newList);
  };

  const copyBibliography = () => {
    const text = bibliography.map(c => c.formattedCitation).join('\n\n');
    navigator.clipboard.writeText(text);
    alert("Bibliografía copiada al portapapeles");
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      <header className="border-b border-slate-200 pb-6">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Gestor de Referencias</h2>
        <p className="text-slate-500 mt-2 text-lg">Genera citas bibliográficas precisas a partir de enlaces, títulos o DOIs.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Generator */}
        <div className="lg:col-span-7 space-y-6">
          <Card title="Generador Automático" className="border-t-4 border-t-emerald-500">
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Estilo de Citación</label>
                <select 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="APA 7.ª edición">APA 7.ª edición (Estándar)</option>
                  <option value="MLA 9.ª edición">MLA 9.ª edición (Literatura/Artes)</option>
                  <option value="Chicago Manual of Style">Chicago (Historia/Ciencias Sociales)</option>
                  <option value="IEEE">IEEE (Ingeniería/Técnico)</option>
                  <option value="Harvard">Harvard</option>
                  <option value="Vancouver">Vancouver (Medicina)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Fuente (URL, Título, DOI o ISBN)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    className="flex-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none placeholder:text-slate-400"
                    placeholder="Ej: https://nature.com/article... o 'Cien años de soledad'"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                  />
                  <Button onClick={handleGenerate} disabled={loading || !input.trim()} className="shrink-0">
                    {loading ? <Spinner /> : 'Generar Cita'}
                  </Button>
                </div>
                <p className="text-xs text-slate-500 mt-2">La IA buscará los metadatos automáticamente en la web.</p>
              </div>
            </div>

            {currentCitation && (
              <div className="mt-8 bg-emerald-50/50 rounded-xl p-6 border border-emerald-100 animate-fade-in-up">
                <div className="flex justify-between items-start mb-4">
                   <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide bg-emerald-100 px-2 py-1 rounded">
                     {currentCitation.sourceType}
                   </span>
                </div>
                
                <p className="font-serif text-lg text-slate-800 leading-relaxed mb-4 pl-4 border-l-4 border-emerald-400 py-1">
                  {currentCitation.formattedCitation}
                </p>

                <div className="flex space-x-3">
                   <Button onClick={addToBibliography} className="flex-1 flex items-center justify-center">
                     <PlusIcon className="h-5 w-5 mr-2" /> Agregar a Bibliografía
                   </Button>
                   <Button 
                      onClick={() => navigator.clipboard.writeText(currentCitation.formattedCitation)} 
                      variant="outline"
                      className="flex items-center"
                   >
                     <DocumentDuplicateIcon className="h-5 w-5" />
                   </Button>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Right: Bibliography List */}
        <div className="lg:col-span-5 space-y-6">
           <Card title={`Bibliografía (${bibliography.length})`} className="h-full border-t-4 border-t-slate-600 bg-slate-50/50">
              {bibliography.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <BookOpenIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aún no has agregado citas.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bibliography.map((item, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm group relative">
                       <p className="text-sm text-slate-800 font-medium leading-relaxed pr-8">
                         {item.formattedCitation}
                       </p>
                       <div className="mt-2 flex items-center gap-2">
                         <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{item.style}</span>
                       </div>
                       <button 
                         onClick={() => removeCitation(idx)}
                         className="absolute top-2 right-2 text-slate-300 hover:text-red-500 transition-colors p-1"
                       >
                         <TrashIcon className="h-4 w-4" />
                       </button>
                    </div>
                  ))}
                  
                  <div className="pt-4 mt-4 border-t border-slate-200">
                    <Button onClick={copyBibliography} variant="secondary" className="w-full flex justify-center items-center">
                      <ClipboardDocumentCheckIcon className="h-5 w-5 mr-2" /> Copiar Todas
                    </Button>
                  </div>
                </div>
              )}
           </Card>
        </div>
      </div>
    </div>
  );
};

export default CitationsView;
