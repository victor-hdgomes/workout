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

export async function saveMeasurementAction(input: {
  date: string;
  weight: number;
  body_fat: number | null;
  muscle_mass: number | null;
  visceral_fat: number | null;
  water_pct: number | null;
  notes: string | null;
}) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("measurements")
    .upsert({ user_id: user.id, ...input }, { onConflict: "user_id,date" });
  if (error) return { error: error.message };
  revalidatePath("/measurements");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteMeasurementAction(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("measurements")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/measurements");
  revalidatePath("/dashboard");
  return { ok: true };
}
