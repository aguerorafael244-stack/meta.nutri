
import React, { useState, useMemo } from 'react';
import { GlassCard } from './GlassCard.tsx';
import { Meal, GoalType, FoodItem } from '../types.ts';
import { Plus, Search, Apple, Coffee, Utensils, Moon, Sparkles, RefreshCw, Trash2, X, ChevronRight, Scale, Flame, Zap } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface DietProps {
  user: any;
}

const Diet: React.FC<DietProps> = ({ user }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingFoodIA, setLoadingFoodIA] = useState(false);
  const [planMode, setPlanMode] = useState<'selection' | 'active'>('selection');
  const [showMealSelector, setShowMealSelector] = useState(false);
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [targetMealId, setTargetMealId] = useState<string | null>(null);
  
  const [newFood, setNewFood] = useState({ name: '', amount: '100' });
  const [meals, setMeals] = useState<Meal[]>([]);
  const goal = user?.goal || GoalType.BULKING;

  const standardMealTypes = [
    { name: 'Café da Manhã', icon: <Coffee size={18} />, time: '08:00' },
    { name: 'Almoço', icon: <Utensils size={18} />, time: '12:30' },
    { name: 'Lanche', icon: <Apple size={18} />, time: '16:30' },
    { name: 'Jantar', icon: <Moon size={18} />, time: '20:00' },
  ];

  const totals = useMemo(() => {
    return meals.reduce((acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [meals]);

  const generateAIPlan = async () => {
    setLoadingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Gere plano alimentar para ${goal}. JSON format.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      const plan = JSON.parse(response.text.trim());
      setMeals(plan.map((p: any) => ({ ...p, id: Math.random().toString(), items: [] })));
      setPlanMode('active');
    } catch (e) { console.error(e); } finally { setLoadingAI(false); }
  };

  const handleSmartSave = async () => {
    if (!targetMealId) return;
    setLoadingFoodIA(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Macros para ${newFood.name}, ${newFood.amount}g. JSON.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      const macros = JSON.parse(response.text.trim());
      setMeals(prev => prev.map(m => m.id === targetMealId ? { ...m, ...macros } : m));
      setShowFoodModal(false);
    } catch (e) { console.error(e); } finally { setLoadingFoodIA(false); }
  };

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-bottom duration-500 pb-28">
      <div className="flex gap-2">
        <input className="flex-1 glass rounded-2xl p-3 text-sm" placeholder="Buscar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        <button onClick={generateAIPlan} className="p-3 glass rounded-2xl text-purple-400">
          <Sparkles size={20} />
        </button>
      </div>

      <GlassCard className="p-4">
        <div className="grid grid-cols-4 gap-2 text-center">
          <div><p className="text-xs font-bold">{totals.calories}</p><p className="text-[8px] uppercase">Kcal</p></div>
          <div><p className="text-xs font-bold text-purple-400">{totals.protein}g</p><p className="text-[8px] uppercase">Prot</p></div>
          <div><p className="text-xs font-bold text-green-400">{totals.carbs}g</p><p className="text-[8px] uppercase">Carb</p></div>
          <div><p className="text-xs font-bold text-yellow-500">{totals.fat}g</p><p className="text-[8px] uppercase">Gord</p></div>
        </div>
      </GlassCard>

      {planMode === 'selection' ? (
        <button onClick={generateAIPlan} className="w-full h-32 glass rounded-3xl border-purple-500/20 text-purple-400 font-bold">Gerar Plano IA</button>
      ) : (
        <div className="space-y-4">
          {meals.map(m => (
            <GlassCard key={m.id} className="p-4 flex justify-between">
              <span className="font-bold">{m.name}</span>
              <span className="text-blue-400 font-bold">{m.calories} kcal</span>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default Diet;
