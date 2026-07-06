"use client";

import * as React from "react";
import { Check, Copy, Minus, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import type { MealIngredient } from "@/lib/db/types";
import { cn } from "@/lib/utils";

type CartItem = { key: string; food: string; total: number; unit: string };

function fmt(n: number) {
  return String(Math.round(n * 100) / 100).replace(".", ",");
}

// agrega por alimento+unidade, multiplicando pela qtd de dias
function buildCart(ingredients: MealIngredient[], days: number): CartItem[] {
  const map = new Map<string, CartItem>();
  for (const ing of ingredients) {
    const key = `${ing.food.trim().toLowerCase()}|${ing.unit}`;
    const existing = map.get(key);
    if (existing) existing.total += ing.quantity * days;
    else
      map.set(key, {
        key,
        food: ing.food.trim(),
        total: ing.quantity * days,
        unit: ing.unit,
      });
  }
  return [...map.values()].sort((a, b) => a.food.localeCompare(b.food, "pt-BR"));
}

export function ShoppingView({ ingredients }: { ingredients: MealIngredient[] }) {
  const [days, setDays] = React.useState(7);
  const [bought, setBought] = React.useState<Record<string, boolean>>({});

  const cart = React.useMemo(() => buildCart(ingredients, days), [ingredients, days]);
  const boughtCount = cart.filter((i) => bought[i.key]).length;

  const setDaysSafe = (n: number) => setDays(Math.min(60, Math.max(1, n)));

  const copyList = async () => {
    const text = cart
      .map((i) => `${bought[i.key] ? "[x]" : "[ ]"} ${i.food} — ${fmt(i.total)} ${i.unit}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Lista copiada!");
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <ShoppingCart className="h-6 w-6" /> Lista de compras
          </h1>
          <p className="text-sm text-muted-foreground">
            Gerada a partir dos ingredientes do seu plano alimentar.
          </p>
        </div>
        <div className="flex items-end gap-2">
          <div className="space-y-1">
            <Label className="text-xs">Dias</Label>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9"
                onClick={() => setDaysSafe(days - 1)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                type="number"
                min={1}
                max={60}
                value={days}
                className="w-16 text-center"
                onChange={(e) => setDaysSafe(Number(e.target.value) || 1)}
              />
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9"
                onClick={() => setDaysSafe(days + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Button variant="outline" onClick={copyList} disabled={cart.length === 0}>
            <Copy className="mr-2 h-4 w-4" /> Copiar
          </Button>
        </div>
      </div>

      {cart.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Nenhum ingrediente cadastrado. Adicione ingredientes às refeições na aba{" "}
            <a href="/plan" className="font-medium text-foreground underline">
              Meu Plano → Dieta
            </a>
            .
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">
                {cart.length} {cart.length === 1 ? "item" : "itens"} · {days}{" "}
                {days === 1 ? "dia" : "dias"}
              </CardTitle>
              <span className="text-sm text-muted-foreground tabular-nums">
                {boughtCount}/{cart.length}
              </span>
            </div>
            <Progress value={(boughtCount / cart.length) * 100} className="mt-2" />
          </CardHeader>
          <CardContent className="space-y-2">
            {cart.map((item) => {
              const done = !!bought[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setBought((b) => ({ ...b, [item.key]: !done }))}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                    done
                      ? "border-[color:var(--color-income)]/50 bg-[color:var(--color-income)]/10"
                      : "border-border hover:bg-accent/50",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                      done
                        ? "border-[color:var(--color-income)] bg-[color:var(--color-income)] text-background"
                        : "border-muted-foreground",
                    )}
                  >
                    {done ? <Check className="h-3 w-3" /> : null}
                  </span>
                  <span
                    className={cn(
                      "flex-1 text-sm font-medium",
                      done && "line-through opacity-70",
                    )}
                  >
                    {item.food}
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {fmt(item.total)} {item.unit}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
