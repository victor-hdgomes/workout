// Tipos das tabelas do Supabase (schema em /supabase/schema.sql)

export interface Profile {
  id: string;
  display_name: string | null;
  locale: string;
  kcal_target: number;
  protein_target: number;
  carbs_target: number;
  fat_target: number;
  water_target: number;
  goal_weight: number | null;
  goal_fat: number | null;
}

export interface WorkoutDay {
  id: string;
  user_id: string;
  name: string;
  weekday: number | null;
  cardio: string | null;
  position: number;
}

export interface PlanExercise {
  id: string;
  user_id: string;
  day_id: string;
  name: string;
  target_sets: number;
  target_reps: string;
  position: number;
}

export interface Meal {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  protein_g: number;
  kcal: number;
  position: number;
}

export interface MealIngredient {
  id: string;
  user_id: string;
  meal_id: string;
  food: string;
  quantity: number;
  unit: string;
  position: number;
}

export interface Measurement {
  id: string;
  user_id: string;
  date: string;
  weight: number;
  body_fat: number | null;
  muscle_mass: number | null;
  visceral_fat: number | null;
  water_pct: number | null;
  notes: string | null;
}

export interface WorkoutLog {
  id: string;
  user_id: string;
  day_id: string | null;
  day_name: string;
  date: string;
  notes: string | null;
}

export interface SetLog {
  id: string;
  user_id: string;
  workout_log_id: string;
  exercise: string;
  set_number: number;
  reps: number | null;
  load: number | null;
}

export interface MealLog {
  id: string;
  user_id: string;
  date: string;
  meal_id: string;
}

export interface WaterLog {
  user_id: string;
  date: string;
  liters: number;
}

// Mantém compatibilidade com createClient<Database>() dos clients copiados.
// (sem geração de tipos do Supabase — os tipos acima são usados manualmente)
export type Database = Record<string, never>;
