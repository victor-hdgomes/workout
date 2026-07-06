"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { TEMPLATE_MEALS, TEMPLATE_WORKOUT_DAYS } from "@/lib/plan-template";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  return { supabase, user };
}

// ---------- Plano modelo ----------
export async function seedTemplatePlanAction() {
  const { supabase, user } = await requireUser();

  for (const [i, day] of TEMPLATE_WORKOUT_DAYS.entries()) {
    const { data: created, error } = await supabase
      .from("workout_days")
      .insert({
        user_id: user.id,
        name: day.name,
        weekday: day.weekday,
        cardio: day.cardio,
        position: i,
      })
      .select("id")
      .single();
    if (error) return { error: error.message };
    const rows = day.exercises.map((ex, j) => ({
      user_id: user.id,
      day_id: created.id,
      name: ex.name,
      target_sets: ex.target_sets,
      target_reps: ex.target_reps,
      position: j,
    }));
    const { error: exError } = await supabase.from("plan_exercises").insert(rows);
    if (exError) return { error: exError.message };
  }

  for (const [i, meal] of TEMPLATE_MEALS.entries()) {
    const { ingredients, ...mealRow } = meal;
    const { data: created, error: mealError } = await supabase
      .from("meals")
      .insert({ user_id: user.id, ...mealRow, position: i })
      .select("id")
      .single();
    if (mealError) return { error: mealError.message };
    if (ingredients?.length) {
      const rows = ingredients.map((ing, j) => ({
        user_id: user.id,
        meal_id: created.id,
        food: ing.food,
        quantity: ing.quantity,
        unit: ing.unit,
        position: j,
      }));
      const { error: ingError } = await supabase.from("meal_ingredients").insert(rows);
      if (ingError) return { error: ingError.message };
    }
  }

  revalidatePath("/plan");
  revalidatePath("/workouts");
  revalidatePath("/diet");
  revalidatePath("/shopping");
  return { ok: true };
}

// ---------- Dias de treino ----------
export async function saveWorkoutDayAction(input: {
  id?: string;
  name: string;
  weekday: number | null;
  cardio: string | null;
  position: number;
}) {
  const { supabase, user } = await requireUser();
  const row = { user_id: user.id, ...input };
  const { error } = input.id
    ? await supabase.from("workout_days").update(row).eq("id", input.id).eq("user_id", user.id)
    : await supabase.from("workout_days").insert(row);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/workouts");
  return { ok: true };
}

export async function deleteWorkoutDayAction(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("workout_days")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/workouts");
  return { ok: true };
}

// ---------- Exercícios do plano ----------
export async function savePlanExerciseAction(input: {
  id?: string;
  day_id: string;
  name: string;
  target_sets: number;
  target_reps: string;
  position: number;
}) {
  const { supabase, user } = await requireUser();
  const row = { user_id: user.id, ...input };
  const { error } = input.id
    ? await supabase.from("plan_exercises").update(row).eq("id", input.id).eq("user_id", user.id)
    : await supabase.from("plan_exercises").insert(row);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/workouts");
  return { ok: true };
}

export async function deletePlanExerciseAction(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("plan_exercises")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/workouts");
  return { ok: true };
}

// ---------- Refeições ----------
export async function saveMealAction(input: {
  id?: string;
  name: string;
  description: string | null;
  protein_g: number;
  kcal: number;
  position: number;
}) {
  const { supabase, user } = await requireUser();
  const row = { user_id: user.id, ...input };
  const { error } = input.id
    ? await supabase.from("meals").update(row).eq("id", input.id).eq("user_id", user.id)
    : await supabase.from("meals").insert(row);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/diet");
  return { ok: true };
}

export async function deleteMealAction(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("meals")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/diet");
  revalidatePath("/shopping");
  return { ok: true };
}

// ---------- Ingredientes das refeições ----------
export async function saveMealIngredientAction(input: {
  id?: string;
  meal_id: string;
  food: string;
  quantity: number;
  unit: string;
  position: number;
}) {
  const { supabase, user } = await requireUser();
  const row = { user_id: user.id, ...input };
  const { error } = input.id
    ? await supabase
        .from("meal_ingredients")
        .update(row)
        .eq("id", input.id)
        .eq("user_id", user.id)
    : await supabase.from("meal_ingredients").insert(row);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/shopping");
  return { ok: true };
}

export async function deleteMealIngredientAction(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("meal_ingredients")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/shopping");
  return { ok: true };
}

// ---------- Metas ----------
export async function saveTargetsAction(input: {
  kcal_target: number;
  protein_target: number;
  carbs_target: number;
  fat_target: number;
  water_target: number;
  goal_weight: number | null;
  goal_fat: number | null;
}) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update(input)
    .eq("id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/plan");
  revalidatePath("/dashboard");
  revalidatePath("/diet");
  return { ok: true };
}
