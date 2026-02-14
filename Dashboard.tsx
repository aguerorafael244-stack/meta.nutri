
import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { GlassCard } from './GlassCard.tsx';
import { 
  Sparkles, 
  TrendingDown, 
  Calendar, 
  Droplets, 
  AlertCircle, 
  RefreshCw, 
  Flame, 
  Beef, 
  Wheat, 
  CircleDashed,
  ChevronRight,
  TrendingUp,
  Minus
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface DashboardProps {
  user: any;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [insight, setInsight] = useState<string>("Sua jornada MetaNutri começa agora. Registre sua primeira refeição para análise.");
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [waterGlasses, setWaterGlasses] = useState(0);

  // Macro stats initialized to zero
  const macroStats = [
    { label: 'Proteínas', consumed: 0, goal: 180, icon: <Beef size={18} />, color: '#A855F7', glow: 'shadow-purple-500/20' },
    { label: 'Carbos', consumed: 0, goal: 250, icon: <Wheat size={18} />, color: '#22C55E', glow: 'shadow-green-500/20' },
    { label: 'Gorduras', consumed: 0, goal: 70, icon: <CircleDashed size={18} />, color: '#EAB308', glow: 'shadow-yellow-500/20' },
  ];

  const chartData = [
    { value: 0, color: '#3B82F6' },
    { value: 100, color: 'rgba(255,255,255,0.05)' },
  ];

  const generateSmartInsight = async () => {
    setLoadingInsight(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Motor MetaNutri IA: Usuário ${user.name} acabou de se registrar. Objetivo: ${user.goal}. Altura: ${user.height}. Peso: ${user.weight}. Gere um incentivo inicial técnico de 2 frases.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setInsight(response.text || "Consistência é a base de todo resultado estético.");
    } catch (error) {
      setInsight("Mantenha o foco nos seus macros diários para atingir seu objetivo.");
    } finally {
      setLoadingInsight(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 pb-24">
      
      {/* Smart Insight Card */}
      <GlassCard className="border-l-4 border-blue-500 bg-blue-500/5 relative overflow-hidden group py-4 px-5">
        <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity">
          <button onClick={generateSmartInsight} disabled={loadingInsight} className="text-blue-400">
            <RefreshCw size={14} className={loadingInsight ? 'animate-spin' : ''} />
          </button>
        </div>
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 shadow-lg shadow-blue-500/10">
            <Sparkles size={18} />
          </div>
          <div className="flex-1">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-1">Status MetaNutri IA</h4>
            <div className="text-[11px] text-gray-400 leading-tight">
              {loadingInsight ? "Processando biométrica..." : insight}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Main Calories & Progress */}
      <GlassCard className="relative overflow-hidden pt-8 pb-6">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full -mr-16 -mt-16"></div>
        <div className="flex flex-col items-center justify-center">
          <h3 className="text-gray-500 text-[10px] uppercase font-bold tracking-[0.2em] mb-2">Balanço Calórico</h3>
          
          <div className="w-full h-40 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="80%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-10">
              <span className="text-4xl font-black tracking-tighter bg-gradient-to-r from-blue-400 via-white to-purple-400 bg-clip-text text-transparent">0%</span>
              <span className="text-gray-600 text-[8px] uppercase tracking-widest mt-1">completado</span>
            </div>
          </div>

          <div className="flex flex-col items-center mt-[-10px]">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black">0</span>
              <span className="text-xs font-medium text-gray-500">/ 2.400 kcal</span>
            </div>
            <div className="mt-4 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[9px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-500/5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
              Foco: {user?.goal} Ativo
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Weight & Consistency Quick Stats - Zered/Real */}
      <div className="grid grid-cols-2 gap-4">
        <GlassCard className="p-4 flex flex-col justify-between h-32">
          <div>
            <div className="flex items-center justify-between mb-2">
               <TrendingDown size={14} className="text-blue-500" />
               <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tighter">Peso Meta</span>
            </div>
            <p className="text-xl font-black">{user.targetWeight} <span className="text-[10px] font-normal text-gray-500">kg</span></p>
          </div>
          <div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 w-0"></div>
            </div>
            <p className="text-[9px] text-gray-600 mt-2 font-bold uppercase">Aguardando Início</p>
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex flex-col justify-between h-32">
          <div>
            <div className="flex items-center justify-between mb-2">
               <Calendar size={14} className="text-purple-500" />
               <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tighter">Consistência</span>
            </div>
            <p className="text-xl font-black">0%</p>
          </div>
          <div>
            <div className="flex gap-1.5 items-end h-6">
              {[0,0,0,0,0,0,0].map((_, i) => (
                <div key={i} className="flex-1 rounded-sm bg-white/5 h-1"></div>
              ))}
            </div>
            <p className="text-[9px] text-gray-600 mt-2 font-bold uppercase tracking-widest">Sem registros</p>
          </div>
        </GlassCard>
      </div>

      {/* Macros Grid */}
      <div className="grid grid-cols-2 gap-4">
        {macroStats.map((macro) => (
          <GlassCard key={macro.label} className="p-4 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div 
                className={`p-2 rounded-xl shadow-lg ${macro.glow}`}
                style={{ color: macro.color, backgroundColor: `${macro.color}15` }}
              >
                {macro.icon}
              </div>
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tight">{macro.label}</span>
            </div>
            <div>
              <div className="flex justify-between items-end mb-1.5">
                <span className="text-sm font-black">{macro.consumed}g</span>
                <span className="text-[9px] text-gray-600 font-bold uppercase tracking-tighter">Meta: {macro.goal}g</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `0%`, backgroundColor: macro.color }}
                />
              </div>
            </div>
          </GlassCard>
        ))}

        <GlassCard className="p-4 flex flex-col gap-4 border-blue-500/20">
          <div className="flex justify-between items-start">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 shadow-lg shadow-blue-500/10">
              <Droplets size={18} />
            </div>
            <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tight">Hidratação</span>
          </div>
          <div>
            <div className="flex justify-between items-end mb-1.5">
              <span className="text-sm font-black">{waterGlasses} / 10</span>
              <span className="text-[9px] text-gray-600 font-bold uppercase tracking-tighter">copos</span>
            </div>
            <div className="flex gap-1">
              {[...Array(10)].map((_, i) => (
                <div 
                  key={i} 
                  onClick={() => setWaterGlasses(i + 1)}
                  className={`h-1 flex-1 rounded-full cursor-pointer transition-all ${i < waterGlasses ? 'bg-blue-400' : 'bg-white/5'}`}
                ></div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>

    </div>
  );
};

export default Dashboard;
