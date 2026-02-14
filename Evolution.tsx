
import React, { useState, useMemo } from 'react';
import { GlassCard } from './GlassCard';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, ShieldCheck, Zap, Sparkles, RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface EvolutionProps {
  user: any;
}

const Evolution: React.FC<EvolutionProps> = ({ user }) => {
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  // Use real data from user profile, or empty if none exists beyond initial
  const weightHistory = useMemo(() => user.weightHistory || [], [user.weightHistory]);

  const currentWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : user.weight;
  const startWeight = weightHistory.length > 0 ? weightHistory[0].weight : user.weight;
  const totalLoss = startWeight - currentWeight;

  const generateProgressAnalysis = async () => {
    if (weightHistory.length < 2) {
      setAnalysis("Continue registrando seu peso diariamente para que eu possa analisar tendências biométricas reais.");
      return;
    }
    
    setLoadingAnalysis(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `PROMPT – ANÁLISE DE PROGRESSO
      Com base no histórico de peso real do usuário: ${JSON.stringify(weightHistory)}
      
      Objetivo do Usuário: ${user?.goal || 'Cutting'}
      Ritmo Ideal: 0.5kg a 0.8kg por semana.
      
      Analise tecnicamente e sugira ajustes nutricionais.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setAnalysis(response.text || "Dados insuficientes para análise.");
    } catch (error) {
      console.error("Erro na análise de progresso:", error);
      setAnalysis("Erro ao processar análise biométrica.");
    } finally {
      setLoadingAnalysis(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in zoom-in-95 duration-500 pb-28">
      
      {/* Weight Chart Card */}
      <GlassCard className="h-80 flex flex-col gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full -mr-16 -mt-16"></div>
        <div className="flex items-center justify-between z-10">
          <div>
            <h4 className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Monitoramento de Peso</h4>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black">{currentWeight} <span className="text-xs font-normal text-gray-500">kg</span></span>
              {weightHistory.length > 1 && (
                <span className={`text-[10px] font-bold flex items-center gap-0.5 ${totalLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {totalLoss >= 0 ? <TrendingDown size={10} /> : <TrendingUp size={10} />} 
                  {Math.abs(totalLoss).toFixed(1)}kg (Total)
                </span>
              )}
            </div>
          </div>
          <Activity size={18} className="text-blue-500" />
        </div>

        <div className="flex-1 z-10 -ml-4 flex items-center justify-center">
          {weightHistory.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightHistory}>
                <defs>
                  <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#4B5563', fontSize: 10}} 
                />
                <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B1020', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                  itemStyle={{ color: '#3B82F6' }}
                />
                <Line type="monotone" dataKey="weight" stroke="url(#lineGradient)" strokeWidth={3} dot={{ r: 4, fill: '#3B82F6', strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center px-6">
              <p className="text-[10px] text-gray-600 uppercase font-black tracking-widest leading-relaxed">
                Aguardando mais registros de peso para gerar projeção gráfica...
              </p>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Analysis Trigger Button */}
      <button 
        onClick={generateProgressAnalysis}
        disabled={loadingAnalysis}
        className="w-full py-4 glass border-purple-500/20 rounded-2xl flex items-center justify-center gap-3 group active:scale-95 transition-all overflow-hidden relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        {loadingAnalysis ? <RefreshCw size={18} className="animate-spin text-purple-400" /> : <Sparkles size={18} className="text-purple-400" />}
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-400">
          {loadingAnalysis ? 'Sincronizando Tendências...' : 'Análise de Progresso IA'}
        </span>
      </button>

      {/* Analysis Result Card */}
      {analysis && (
        <GlassCard className="border-l-4 border-purple-500 bg-purple-500/5 animate-in slide-in-from-top duration-500">
           <div className="flex items-start gap-4">
             <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
               <Zap size={20} />
             </div>
             <div className="flex-1">
               <h4 className="text-[10px] font-bold uppercase tracking-widest text-purple-400 mb-3">Relatório de Desempenho</h4>
               <div className="text-xs text-gray-300 leading-relaxed prose prose-invert max-w-none">
                 {analysis}
               </div>
             </div>
           </div>
        </GlassCard>
      )}

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <GlassCard className="p-4 flex flex-col gap-2 relative overflow-hidden group">
          <ShieldCheck size={18} className="text-blue-500 mb-1" />
          <span className="text-[9px] text-gray-500 uppercase font-bold">Gordura Corporal</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold">{user.bodyFat} <span className="text-xs font-normal text-gray-500">%</span></span>
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex flex-col gap-2 relative overflow-hidden group">
          <Zap size={18} className="text-purple-500 mb-1" />
          <span className="text-[9px] text-gray-500 uppercase font-bold">Consistência Dieta</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold">0 <span className="text-xs font-normal text-gray-500">%</span></span>
          </div>
          <div className="mt-2 text-[8px] text-gray-600 font-bold uppercase">Aguardando dados</div>
        </GlassCard>
      </div>

      {/* Weekly Fidelity (Consistency Map) - Zered for new accounts */}
      <GlassCard className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h4 className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Fidelidade Semanal</h4>
          <span className="text-[10px] text-blue-400 font-bold">0%</span>
        </div>
        <div className="flex gap-2">
          {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((day, i) => (
            <div key={i} className="flex-1 flex flex-col gap-2 items-center">
              <div className="w-full h-12 rounded-xl flex items-center justify-center bg-white/5 border border-white/5 text-gray-600">
                <Minus size={14} />
              </div>
              <span className="text-[8px] font-bold text-gray-600">{day}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default Evolution;
