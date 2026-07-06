import { redirect } from "next/navigation";

import { ShoppingView } from "@/components/organisms/shopping/shopping-view";
import { createClient } from "@/lib/supabase/server";
import type { MealIngredient } from "@/lib/db/types";

export default async function ShoppingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: ingredients } = await supabase
    .from("meal_ingredients")
    .select("*")
    .eq("user_id", user.id)
    .order("food");

  return <ShoppingView ingredients={(ingredients ?? []) as MealIngredient[]} />;
}
