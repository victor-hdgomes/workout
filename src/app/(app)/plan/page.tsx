import { redirect } from "next/navigation";

import { PlanView } from "@/components/organisms/plan/plan-view";
import { createClient } from "@/lib/supabase/server";
import type {
  Meal,
  MealIngredient,
  PlanExercise,
  Profile,
  WorkoutDay,
} from "@/lib/db/types";

export default async function PlanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [
    { data: profile },
    { data: days },
    { data: exercises },
    { data: meals },
    { data: ingredients },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("workout_days").select("*").eq("user_id", user.id).order("position"),
    supabase.from("plan_exercises").select("*").eq("user_id", user.id).order("position"),
    supabase.from("meals").select("*").eq("user_id", user.id).order("position"),
    supabase.from("meal_ingredients").select("*").eq("user_id", user.id).order("position"),
  ]);

  return (
    <PlanView
      profile={profile as Profile}
      days={(days ?? []) as WorkoutDay[]}
      exercises={(exercises ?? []) as PlanExercise[]}
      meals={(meals ?? []) as Meal[]}
      ingredients={(ingredients ?? []) as MealIngredient[]}
    />
  );
}
