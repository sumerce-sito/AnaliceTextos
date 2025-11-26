
import React, { useState } from 'react';
import { analyzeTone } from '../services/geminiService';
import { ToneAnalysisResult } from '../types';
import { Button, Card, Spinner } from '../components/ui';
import { SpeakerWaveIcon, SparklesIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

const ToneView: React.FC = () => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ToneAnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeTone(text);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Error al analizar el tono.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      <header className="border-b border-slate-200 pb-6">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Analizador de Tono y Estilo</h2>
        <p className="text-slate-500 mt-2 text-lg">Descubre cómo suena tu texto: mide la formalidad, objetividad y claridad.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input */}
        <div className="lg:col-span-5 space-y-6">
          <Card 
            title="Texto a Evaluar" 
            className="border-t-4 border-t-emerald-500 h-full"
          >
            <textarea
              className="w-full h-80 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 resize-none text-base leading-relaxed bg-slate-50/50 placeholder:text-slate-400"
              placeholder="Pega aquí el ensayo, correo o artículo para analizar su tono..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="mt-4">
              <Button 
                onClick={handleAnalyze} 
                disabled={loading || !text.trim()} 
                className="w-full flex justify-center items-center py-3 shadow-lg"
              >
                {loading ? <Spinner /> : <><SpeakerWaveIcon className="h-5 w-5 mr-2" /> Analizar Tono</>}
              </Button>
            </div>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-7 space-y-6">
          {result ? (
            <div className="space-y-6 animate-fade-in-up">
              {/* Overall Score Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row items-center gap-6 border-t-4 border-t-purple-500">
                 <div className="flex-1 text-center md:text-left">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Tono Predominante</h3>
                    <div className="text-3xl font-extrabold text-slate-800">{result.overallTone}</div>
                    <p className="text-slate-600 mt-2 text-sm">{result.summary}</p>
                 </div>
                 <div className="w-full md:w-64 h-64 relative">
                    <ResponsiveContainer width="100%" height="100%">
                       <RadarChart cx="50%" cy="50%" outerRadius="80%" data={result.metrics}>
                          <PolarGrid stroke="#e2e8f0" />
                          <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                          <Radar
                             name="Puntaje"
                             dataKey="score"
                             stroke="#10b981"
                             strokeWidth={3}
                             fill="#10b981"
                             fillOpacity={0.3}
                          />
                          <RechartsTooltip 
                             contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                          />
                       </RadarChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* Metrics Detail */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 {result.metrics.map((metric, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                       <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-slate-700">{metric.name}</span>
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                             metric.score >= 80 ? 'bg-emerald-100 text-emerald-700' : 
                             metric.score >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                          }`}>
                             {metric.score}/100
                          </span>
                       </div>
                       <div className="w-full bg-slate-100 rounded-full h-2 mb-3">
                          <div 
                             className={`h-2 rounded-full ${
                                metric.score >= 80 ? 'bg-emerald-500' : 
                                metric.score >= 50 ? 'bg-amber-500' : 'bg-red-400'
                             }`} 
                             style={{ width: `${metric.score}%` }}
                          ></div>
                       </div>
                       <p className="text-xs text-slate-500 leading-tight">
                          {metric.description}
                       </p>
                    </div>
                 ))}
              </div>

              {/* Suggestions */}
              <Card title="Sugerencias de Mejora" className="border-t-4 border-t-amber-400">
                 <ul className="space-y-3">
                    {result.suggestions.map((suggestion, idx) => (
                       <li key={idx} className="flex items-start text-sm text-slate-700">
                          <SparklesIcon className="h-5 w-5 text-amber-500 mr-3 flex-shrink-0" />
                          {suggestion}
                       </li>
                    ))}
                 </ul>
              </Card>
            </div>
          ) : (
             <div className="h-full bg-slate-100/50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center text-slate-400">
                <ChartBarIcon className="h-16 w-16 mb-4 text-slate-300" />
                <h3 className="text-lg font-medium text-slate-600">Esperando texto</h3>
                <p className="text-sm mt-2 max-w-xs">Analiza para ver la gráfica de radar, las métricas emocionales y consejos de estilo.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ToneView;
