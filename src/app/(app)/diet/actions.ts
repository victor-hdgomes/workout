"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  return { supabase, user };
}

export async function toggleMealAction(input: {
  date: string;
  meal_id: string;
  done: boolean;
}) {
  const { supabase, user } = await requireUser();
  const { error } = input.done
    ? await supabase
        .from("meal_logs")
        .upsert(
          { user_id: user.id, date: input.date, meal_id: input.meal_id },
          { onConflict: "user_id,date,meal_id" },
        )
    : await supabase
        .from("meal_logs")
        .delete()
        .eq("user_id", user.id)
        .eq("date", input.date)
        .eq("meal_id", input.meal_id);
  if (error) return { error: error.message };
  revalidatePath("/diet");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function setWaterAction(input: { date: string; liters: number }) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("water_logs")
    .upsert(
      { user_id: user.id, date: input.date, liters: Math.max(0, input.liters) },
      { onConflict: "user_id,date" },
    );
  if (error) return { error: error.message };
  revalidatePath("/diet");
  return { ok: true };
}
