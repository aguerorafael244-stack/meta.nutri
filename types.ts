
export enum GoalType {
  CUTTING = 'Cutting',
  BULKING = 'Bulking',
  MAINTENANCE = 'Manutenção'
}

export interface MacroData {
  label: string;
  consumed: number;
  goal: number;
  icon: string;
  color: string;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Meal {
  id: string;
  name: string;
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  suggestion?: string;
  items?: FoodItem[];
}

export type AppTab = 'dashboard' | 'goals' | 'diet' | 'evolution' | 'profile' | 'settings';
