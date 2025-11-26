
import React, { useState } from 'react';
import { analyzeTextWithGrounding } from '../services/geminiService';
import { AnalysisResult, RiskFragment } from '../types';
import { Button, Card, Badge, Spinner } from '../components/ui';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { ExclamationTriangleIcon, LinkIcon, CheckCircleIcon, ArrowDownTrayIcon, MagnifyingGlassIcon, DocumentTextIcon, CalendarDaysIcon } from '@heroicons/react/24/solid';
import { jsPDF } from 'jspdf';

const AnalyzeView: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeTextWithGrounding(inputText);
      setResult(data);
    } catch (error) {
      alert("Error durante el análisis. Por favor intenta de nuevo.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxLineWidth = pageWidth - margin * 2;

    let currentY = 20;
    const addText = (text: string, fontSize: number = 10, isBold: boolean = false, color: [number, number, number] = [0, 0, 0]) => {
      doc.setFontSize(fontSize);
      doc.setFont("helvetica", isBold ? "bold" : "normal");
      doc.setTextColor(color[0], color[1], color[2]);
      const splitText = doc.splitTextToSize(text, maxLineWidth);
      if (currentY + splitText.length * (fontSize / 2) > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        currentY = margin;
      }
      doc.text(splitText, margin, currentY);
      currentY += splitText.length * (fontSize * 0.4) + 4;
    };

    // Emerald-600 RGB: [5, 150, 105]
    addText("Informe de Originalidad", 22, true, [5, 150, 105]);
    addText(`Generado: ${new Date().toLocaleDateString()}`, 10, false, [100, 116, 139]);
    currentY += 10;
    addText(`Índice de Similitud: ${result.similarityScore}%`, 14, true, result.similarityScore > 20 ? [220, 38, 38] : [22, 163, 74]);
    addText(`Nivel de Riesgo: ${result.riskLevel}`, 12, true);
    currentY += 8;
    addText("Resumen Ejecutivo:", 12, true);
    addText(result.summary, 10);
    currentY += 8;

    if (result.groundingSources.length > 0) {
      addText("Fuentes Detectadas:", 12, true);
      result.groundingSources.forEach(source => {
        addText(`• ${source.title || 'Sitio web'}: ${source.url}`, 9, false, [5, 150, 105]);
      });
      currentY += 8;
    }

    if (result.fragments.length > 0) {
      addText("Detalle de Fragmentos de Riesgo:", 12, true);
      result.fragments.forEach(frag => {
        currentY += 2;
        addText(`[${frag.severity.toUpperCase()}] ${frag.type}`, 9, true, [100, 116, 139]);
        addText(`"${frag.fragment}"`, 9, false, [51, 65, 85]);
        addText(`Motivo: ${frag.reason}`, 9, false, [245, 158, 11]);
        currentY += 4;
      });
    } else {
        addText("No se encontraron fragmentos sospechosos en el texto analizado.", 10, false, [22, 163, 74]);
    }
    
    currentY += 10;
    addText("Recomendaciones:", 12, true);
    result.recommendations.forEach((rec, i) => {
        addText(`${i + 1}. ${rec}`, 10);
    });

    doc.save("informe_originalidad.pdf");
  };

  const chartData = result ? [
    { name: 'Original', value: result.originalityScore },
    { name: 'Similitud', value: result.similarityScore },
  ] : [];

  const COLORS = ['#10b981', '#ef4444'];

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Reporte de Originalidad</h2>
          <p className="text-slate-500 mt-2 text-lg">Analiza textos para detectar plagio, clichés y similitudes en la web.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="h-full border-t-4 border-t-emerald-500" title="Texto a Analizar">
            <div className="relative">
              <textarea
                className="w-full h-80 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none font-normal text-slate-700 text-base leading-relaxed bg-slate-50 transition-all placeholder:text-slate-400"
                placeholder="Pega aquí el texto de tu ensayo, tesis o artículo académico..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <div className="absolute bottom-4 right-4 text-xs text-slate-400 pointer-events-none">
                {inputText.length} caracteres
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button 
                onClick={handleAnalyze} 
                disabled={loading || !inputText.trim()}
                className="w-full sm:w-auto flex justify-center items-center px-8 py-3 text-base"
              >
                {loading ? <><Spinner /> Analizando...</> : <><MagnifyingGlassIcon className="h-5 w-5 mr-2" /> Analizar Texto</>}
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column: Mini Stats Preview */}
        <div className="lg:col-span-4 space-y-6">
          {!result ? (
            <div className="h-96 bg-slate-100/50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                <CheckCircleIcon className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-lg font-medium text-slate-600">Listo para analizar</h3>
              <p className="text-sm mt-2 max-w-[200px]">Ingresa tu texto y presiona analizar para ver los resultados aquí.</p>
            </div>
          ) : (
            <div className="sticky top-6 space-y-6">
              <Card className="overflow-visible border-t-4 border-t-emerald-500">
                <div className="flex flex-col items-center">
                  <div className="relative h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={85}
                          fill="#10b981"
                          paddingAngle={4}
                          dataKey="value"
                          stroke="none"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} 
                        />
                        <Legend verticalAlign="bottom" iconType="circle" />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Similitud</span>
                       <span className={`text-4xl font-extrabold ${result.similarityScore > 20 ? 'text-red-500' : 'text-emerald-500'}`}>
                         {result.similarityScore}%
                       </span>
                    </div>
                  </div>
                  <div className="w-full mt-2 pt-6 border-t border-slate-100 flex justify-between items-center">
                     <span className="text-sm font-medium text-slate-600">Nivel de Riesgo Global</span>
                     <Badge level={result.riskLevel} />
                  </div>
                </div>
              </Card>
              <Button onClick={() => document.getElementById('full-report')?.scrollIntoView({ behavior: 'smooth' })} variant="outline" className="w-full py-3">
                 Ver Informe Detallado ↓
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* FULL REPORT SECTION AT THE BOTTOM */}
      {result && (
        <div id="full-report" className="mt-12 pt-12 border-t border-slate-200 animate-fade-in-up">
           <div className="max-w-4xl mx-auto bg-white shadow-2xl rounded-xl overflow-hidden border border-slate-200">
              {/* Report Header */}
              <div className="bg-slate-900 text-white p-8 md:p-12 flex justify-between items-start">
                 <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">Informe de Originalidad</h1>
                    <p className="text-emerald-300 text-sm uppercase tracking-widest font-semibold">Academic Suite AI Analysis</p>
                 </div>
                 <div className="text-right">
                    <div className="flex items-center justify-end text-slate-300 text-sm mb-1">
                       <CalendarDaysIcon className="h-4 w-4 mr-2" />
                       {new Date().toLocaleDateString()}
                    </div>
                    <div className="text-xs text-slate-500">ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</div>
                 </div>
              </div>

              <div className="p-8 md:p-12 space-y-10">
                 {/* Metrics Row */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-center">
                       <span className="block text-xs font-bold text-slate-500 uppercase mb-2">Puntaje de Similitud</span>
                       <span className={`text-4xl font-extrabold ${result.similarityScore > 20 ? 'text-red-500' : 'text-emerald-500'}`}>
                         {result.similarityScore}%
                       </span>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-center">
                       <span className="block text-xs font-bold text-slate-500 uppercase mb-2">Puntaje de Originalidad</span>
                       <span className="text-4xl font-extrabold text-emerald-600">
                         {result.originalityScore}%
                       </span>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-center flex flex-col items-center justify-center">
                       <span className="block text-xs font-bold text-slate-500 uppercase mb-2">Nivel de Riesgo</span>
                       <Badge level={result.riskLevel} />
                    </div>
                 </div>

                 {/* Executive Summary */}
                 <div>
                    <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 flex items-center">
                       <DocumentTextIcon className="h-5 w-5 mr-2 text-emerald-600" /> Resumen Ejecutivo
                    </h3>
                    <p className="text-slate-700 leading-relaxed text-justify">
                       {result.summary}
                    </p>
                 </div>

                 {/* Sources */}
                 {result.groundingSources.length > 0 && (
                    <div>
                       <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 flex items-center">
                          <LinkIcon className="h-5 w-5 mr-2 text-emerald-600" /> Fuentes Web Detectadas
                       </h3>
                       <ul className="space-y-2">
                          {result.groundingSources.map((source, idx) => (
                             <li key={idx} className="flex items-start text-sm text-slate-600">
                                <span className="mr-2 text-emerald-400">•</span>
                                <a href={source.url} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 hover:underline">
                                   {source.title || source.url} - <span className="text-slate-400 italic text-xs">{source.url}</span>
                                </a>
                             </li>
                          ))}
                       </ul>
                    </div>
                 )}

                 {/* Detailed Fragments */}
                 <div>
                    <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 flex items-center">
                       <ExclamationTriangleIcon className="h-5 w-5 mr-2 text-emerald-600" /> Análisis Detallado de Fragmentos
                    </h3>
                    
                    {result.fragments.length === 0 ? (
                       <div className="bg-emerald-50 text-emerald-800 p-4 rounded-lg text-sm flex items-center">
                          <CheckCircleIcon className="h-5 w-5 mr-2" />
                          El texto no presenta fragmentos de similitud significativa o plagio detectable.
                       </div>
                    ) : (
                       <div className="overflow-x-auto">
                          <table className="min-w-full text-sm text-left">
                             <thead className="bg-slate-50 text-slate-500 font-medium uppercase text-xs">
                                <tr>
                                   <th className="px-4 py-3 rounded-tl-lg">Tipo</th>
                                   <th className="px-4 py-3">Fragmento Detectado</th>
                                   <th className="px-4 py-3 rounded-tr-lg">Motivo / Fuente</th>
                                </tr>
                             </thead>
                             <tbody className="divide-y divide-slate-100">
                                {result.fragments.map((frag, idx) => (
                                   <tr key={idx} className="hover:bg-slate-50/50">
                                      <td className="px-4 py-3 align-top w-32">
                                         <Badge level={frag.severity} />
                                         <div className="mt-1 text-xs text-slate-400 font-medium">{frag.type}</div>
                                      </td>
                                      <td className="px-4 py-3 align-top italic text-slate-700 bg-red-50/30 rounded">
                                         "{frag.fragment}"
                                      </td>
                                      <td className="px-4 py-3 align-top text-slate-600 w-1/3">
                                         {frag.reason}
                                      </td>
                                   </tr>
                                ))}
                             </tbody>
                          </table>
                       </div>
                    )}
                 </div>

                 {/* Recommendations */}
                 {result.recommendations.length > 0 && (
                    <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-100">
                       <h4 className="font-bold text-emerald-900 mb-3 text-sm uppercase">Recomendaciones de Mejora</h4>
                       <ul className="space-y-2">
                          {result.recommendations.map((rec, i) => (
                             <li key={i} className="flex items-start text-sm text-emerald-800">
                                <span className="font-bold mr-2">{i+1}.</span>
                                {rec}
                             </li>
                          ))}
                       </ul>
                    </div>
                 )}
              </div>

              {/* Report Footer Actions */}
              <div className="bg-slate-50 border-t border-slate-200 p-6 flex justify-between items-center">
                 <p className="text-xs text-slate-400">Este informe es generado por IA y debe ser utilizado como herramienta de asistencia.</p>
                 <Button onClick={handleDownloadPDF} variant="primary" className="flex items-center shadow-lg">
                    <ArrowDownTrayIcon className="h-4 w-4 mr-2" /> Descargar PDF Oficial
                 </Button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AnalyzeView;
