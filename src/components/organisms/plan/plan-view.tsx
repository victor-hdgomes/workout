"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Dumbbell,
  Plus,
  ShoppingCart,
  Sparkles,
  Target,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";

import {
  deleteMealAction,
  deleteMealIngredientAction,
  deletePlanExerciseAction,
  deleteWorkoutDayAction,
  saveMealAction,
  saveMealIngredientAction,
  savePlanExerciseAction,
  saveTargetsAction,
  saveWorkoutDayAction,
  seedTemplatePlanAction,
} from "@/app/(app)/plan/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  Meal,
  MealIngredient,
  PlanExercise,
  Profile,
  WorkoutDay,
} from "@/lib/db/types";

const UNITS = ["g", "ml", "un"] as const;

// remove zeros à direta: 1.5 -> "1,5", 4 -> "4"
function formatQty(n: number) {
  return String(Math.round(n * 100) / 100).replace(".", ",");
}

const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export function PlanView({
  profile,
  days,
  exercises,
  meals,
  ingredients,
}: {
  profile: Profile;
  days: WorkoutDay[];
  exercises: PlanExercise[];
  meals: Meal[];
  ingredients: MealIngredient[];
}) {
  const router = useRouter();
  const [seeding, setSeeding] = React.useState(false);
  const isEmpty = days.length === 0 && meals.length === 0;

  const seed = async () => {
    setSeeding(true);
    const res = await seedTemplatePlanAction();
    setSeeding(false);
    if (res?.error) toast.error(res.error);
    else {
      toast.success("Plano modelo aplicado! Agora personalize como quiser.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <ClipboardList className="h-6 w-6" /> Meu Plano
          </h1>
          <p className="text-sm text-muted-foreground">
            Seu plano de treino, alimentação e metas — tudo editável.
          </p>
        </div>
        {isEmpty ? null : (
          <Button variant="outline" size="sm" onClick={seed} disabled={seeding}>
            <Sparkles className="mr-2 h-4 w-4" />
            {seeding ? "Aplicando…" : "Adicionar plano modelo"}
          </Button>
        )}
      </div>

      {isEmpty ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <Sparkles className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="font-medium">Você ainda não tem um plano.</p>
              <p className="text-sm text-muted-foreground">
                Comece com o plano modelo (treino ABCDEF + 7 refeições) e edite depois,
                ou monte o seu do zero nas abas abaixo.
              </p>
            </div>
            <Button onClick={seed} disabled={seeding}>
              <Sparkles className="mr-2 h-4 w-4" />
              {seeding ? "Aplicando…" : "Usar plano modelo"}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Tabs defaultValue="workout">
        <TabsList>
          <TabsTrigger value="workout">
            <Dumbbell className="mr-1.5 h-4 w-4" /> Treino
          </TabsTrigger>
          <TabsTrigger value="diet">
            <UtensilsCrossed className="mr-1.5 h-4 w-4" /> Dieta
          </TabsTrigger>
          <TabsTrigger value="targets">
            <Target className="mr-1.5 h-4 w-4" /> Metas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workout" className="mt-4">
          <WorkoutPlanTab days={days} exercises={exercises} />
        </TabsContent>
        <TabsContent value="diet" className="mt-4">
          <MealsTab meals={meals} ingredients={ingredients} />
        </TabsContent>
        <TabsContent value="targets" className="mt-4">
          <TargetsTab profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ============================================================
// Aba Treino
// ============================================================
function WorkoutPlanTab({
  days,
  exercises,
}: {
  days: WorkoutDay[];
  exercises: PlanExercise[];
}) {
  const router = useRouter();

  return (
    <div className="space-y-4">
      <DayDialog position={days.length}>
        <Button variant="outline" size="sm">
          <Plus className="mr-2 h-4 w-4" /> Novo dia de treino
        </Button>
      </DayDialog>

      <div className="grid gap-4 lg:grid-cols-2">
        {days.map((day) => (
          <Card key={day.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
              <div>
                <CardTitle className="text-base">{day.name}</CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {day.weekday != null ? WEEKDAYS[day.weekday] : "Sem dia fixo"}
                  {day.cardio ? ` · 🏃 ${day.cardio}` : ""}
                </p>
              </div>
              <div className="flex gap-1">
                <DayDialog day={day} position={day.position}>
                  <Button variant="ghost" size="sm">Editar</Button>
                </DayDialog>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={async () => {
                    if (!confirm(`Apagar "${day.name}" e seus exercícios?`)) return;
                    const res = await deleteWorkoutDayAction(day.id);
                    if (res?.error) toast.error(res.error);
                    else router.refresh();
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {exercises
                .filter((ex) => ex.day_id === day.id)
                .map((ex) => (
                  <div
                    key={ex.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm">{ex.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {ex.target_sets}x{ex.target_reps}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <ExerciseDialog dayId={day.id} exercise={ex} position={ex.position}>
                        <Button variant="ghost" size="sm">Editar</Button>
                      </ExerciseDialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={async () => {
                          const res = await deletePlanExerciseAction(ex.id);
                          if (res?.error) toast.error(res.error);
                          else router.refresh();
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              <ExerciseDialog
                dayId={day.id}
                position={exercises.filter((e) => e.day_id === day.id).length}
              >
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="mr-2 h-4 w-4" /> Exercício
                </Button>
              </ExerciseDialog>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function DayDialog({
  day,
  position,
  children,
}: {
  day?: WorkoutDay;
  position: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [name, setName] = React.useState(day?.name ?? "");
  const [weekday, setWeekday] = React.useState<string>(
    day?.weekday != null ? String(day.weekday) : "none",
  );
  const [cardio, setCardio] = React.useState(day?.cardio ?? "");

  const submit = async () => {
    if (!name.trim()) return toast.error("Dê um nome ao treino");
    setPending(true);
    const res = await saveWorkoutDayAction({
      id: day?.id,
      name: name.trim(),
      weekday: weekday === "none" ? null : Number(weekday),
      cardio: cardio.trim() || null,
      position,
    });
    setPending(false);
    if (res?.error) return toast.error(res.error);
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{day ? "Editar dia de treino" : "Novo dia de treino"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: A — Peito + Tríceps"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Dia da semana</Label>
              <Select value={weekday} onValueChange={setWeekday}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sem dia fixo</SelectItem>
                  {WEEKDAYS.map((w, i) => (
                    <SelectItem key={i} value={String(i)}>
                      {w}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Cardio (opcional)</Label>
              <Input
                value={cardio}
                onChange={(e) => setCardio(e.target.value)}
                placeholder="Ex: 20 min esteira"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={pending}>
            {pending ? "Salvando…" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ExerciseDialog({
  dayId,
  exercise,
  position,
  children,
}: {
  dayId: string;
  exercise?: PlanExercise;
  position: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [name, setName] = React.useState(exercise?.name ?? "");
  const [sets, setSets] = React.useState(String(exercise?.target_sets ?? 3));
  const [reps, setReps] = React.useState(exercise?.target_reps ?? "10");

  const submit = async () => {
    if (!name.trim()) return toast.error("Dê um nome ao exercício");
    setPending(true);
    const res = await savePlanExerciseAction({
      id: exercise?.id,
      day_id: dayId,
      name: name.trim(),
      target_sets: Math.max(1, Number(sets) || 3),
      target_reps: reps.trim() || "10",
      position,
    });
    setPending(false);
    if (res?.error) return toast.error(res.error);
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{exercise ? "Editar exercício" : "Novo exercício"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Supino reto"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Séries</Label>
              <Input
                type="number"
                min={1}
                value={sets}
                onChange={(e) => setSets(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Repetições</Label>
              <Input
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="Ex: 6-8, 12, máx"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={pending}>
            {pending ? "Salvando…" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// Aba Dieta
// ============================================================
function MealsTab({
  meals,
  ingredients,
}: {
  meals: Meal[];
  ingredients: MealIngredient[];
}) {
  const router = useRouter();
  const totalProtein = meals.reduce((s, m) => s + m.protein_g, 0);
  const totalKcal = meals.reduce((s, m) => s + m.kcal, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MealDialog position={meals.length}>
          <Button variant="outline" size="sm">
            <Plus className="mr-2 h-4 w-4" /> Nova refeição
          </Button>
        </MealDialog>
        <div className="flex gap-2">
          <Badge variant="secondary" className="tabular-nums">
            ~{totalProtein} g proteína/dia
          </Badge>
          <Badge variant="secondary" className="tabular-nums">
            ~{totalKcal} kcal/dia
          </Badge>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {meals.map((meal) => {
          const mealIngredients = ingredients.filter((ing) => ing.meal_id === meal.id);
          return (
            <Card key={meal.id}>
              <CardContent className="space-y-3 pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium">{meal.name}</p>
                    {meal.description ? (
                      <p className="text-sm text-muted-foreground">{meal.description}</p>
                    ) : null}
                    <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                      ~{meal.protein_g} g prot. · {meal.kcal} kcal
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <MealDialog meal={meal} position={meal.position}>
                      <Button variant="ghost" size="sm">Editar</Button>
                    </MealDialog>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={async () => {
                        if (!confirm(`Apagar "${meal.name}"?`)) return;
                        const res = await deleteMealAction(meal.id);
                        if (res?.error) toast.error(res.error);
                        else router.refresh();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-border pt-3">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <ShoppingCart className="h-3.5 w-3.5" /> Ingredientes
                  </p>
                  {mealIngredients.map((ing) => (
                    <div
                      key={ing.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-border px-2.5 py-1.5"
                    >
                      <span className="truncate text-sm">
                        {ing.food}
                        <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">
                          {formatQty(ing.quantity)} {ing.unit}
                        </span>
                      </span>
                      <div className="flex shrink-0 gap-1">
                        <IngredientDialog
                          mealId={meal.id}
                          ingredient={ing}
                          position={ing.position}
                        >
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                            Editar
                          </Button>
                        </IngredientDialog>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={async () => {
                            const res = await deleteMealIngredientAction(ing.id);
                            if (res?.error) toast.error(res.error);
                            else router.refresh();
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <IngredientDialog mealId={meal.id} position={mealIngredients.length}>
                    <Button variant="outline" size="sm" className="w-full">
                      <Plus className="mr-2 h-4 w-4" /> Ingrediente
                    </Button>
                  </IngredientDialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function MealDialog({
  meal,
  position,
  children,
}: {
  meal?: Meal;
  position: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [name, setName] = React.useState(meal?.name ?? "");
  const [description, setDescription] = React.useState(meal?.description ?? "");
  const [protein, setProtein] = React.useState(String(meal?.protein_g ?? 0));
  const [kcal, setKcal] = React.useState(String(meal?.kcal ?? 0));

  const submit = async () => {
    if (!name.trim()) return toast.error("Dê um nome à refeição");
    setPending(true);
    const res = await saveMealAction({
      id: meal?.id,
      name: name.trim(),
      description: description.trim() || null,
      protein_g: Math.max(0, Number(protein) || 0),
      kcal: Math.max(0, Number(kcal) || 0),
      position,
    });
    setPending(false);
    if (res?.error) return toast.error(res.error);
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{meal ? "Editar refeição" : "Nova refeição"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Café da manhã"
            />
          </div>
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: 4 ovos + 80 g aveia + 1 banana"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Proteína (g)</Label>
              <Input
                type="number"
                min={0}
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Calorias (kcal)</Label>
              <Input
                type="number"
                min={0}
                value={kcal}
                onChange={(e) => setKcal(e.target.value)}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={pending}>
            {pending ? "Salvando…" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function IngredientDialog({
  mealId,
  ingredient,
  position,
  children,
}: {
  mealId: string;
  ingredient?: MealIngredient;
  position: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [food, setFood] = React.useState(ingredient?.food ?? "");
  const [quantity, setQuantity] = React.useState(String(ingredient?.quantity ?? ""));
  const [unit, setUnit] = React.useState(ingredient?.unit ?? "g");

  const submit = async () => {
    if (!food.trim()) return toast.error("Dê um nome ao ingrediente");
    setPending(true);
    const res = await saveMealIngredientAction({
      id: ingredient?.id,
      meal_id: mealId,
      food: food.trim(),
      quantity: Math.max(0, Number(quantity.replace(",", ".")) || 0),
      unit,
      position,
    });
    setPending(false);
    if (res?.error) return toast.error(res.error);
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{ingredient ? "Editar ingrediente" : "Novo ingrediente"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Alimento</Label>
            <Input
              value={food}
              onChange={(e) => setFood(e.target.value)}
              placeholder="Ex: Frango"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Quantidade</Label>
              <Input
                inputMode="decimal"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Ex: 180"
              />
            </div>
            <div className="space-y-2">
              <Label>Unidade</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNITS.map((u) => (
                    <SelectItem key={u} value={u}>
                      {u}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={pending}>
            {pending ? "Salvando…" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================
// Aba Metas
// ============================================================
function TargetsTab({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [form, setForm] = React.useState({
    kcal_target: String(profile?.kcal_target ?? 2200),
    protein_target: String(profile?.protein_target ?? 170),
    carbs_target: String(profile?.carbs_target ?? 200),
    fat_target: String(profile?.fat_target ?? 60),
    water_target: String(profile?.water_target ?? 3.5),
    goal_weight: profile?.goal_weight != null ? String(profile.goal_weight) : "",
    goal_fat: profile?.goal_fat != null ? String(profile.goal_fat) : "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async () => {
    setPending(true);
    const res = await saveTargetsAction({
      kcal_target: Number(form.kcal_target) || 2200,
      protein_target: Number(form.protein_target) || 170,
      carbs_target: Number(form.carbs_target) || 200,
      fat_target: Number(form.fat_target) || 60,
      water_target: Number(form.water_target) || 3.5,
      goal_weight: form.goal_weight ? Number(form.goal_weight) : null,
      goal_fat: form.goal_fat ? Number(form.goal_fat) : null,
    });
    setPending(false);
    if (res?.error) return toast.error(res.error);
    toast.success("Metas salvas!");
    router.refresh();
  };

  const fields: Array<{ key: keyof typeof form; label: string; step?: string }> = [
    { key: "kcal_target", label: "Calorias (kcal/dia)" },
    { key: "protein_target", label: "Proteína (g/dia)" },
    { key: "carbs_target", label: "Carboidratos (g/dia)" },
    { key: "fat_target", label: "Gorduras (g/dia)" },
    { key: "water_target", label: "Água (L/dia)", step: "0.25" },
    { key: "goal_weight", label: "Peso alvo (kg)", step: "0.1" },
    { key: "goal_fat", label: "% Gordura alvo", step: "0.5" },
  ];

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="text-base">Metas diárias e objetivo</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {fields.map((f) => (
            <div key={f.key} className="space-y-2">
              <Label>{f.label}</Label>
              <Input
                type="number"
                step={f.step ?? "1"}
                value={form[f.key]}
                onChange={set(f.key)}
              />
            </div>
          ))}
        </div>
        <Button onClick={submit} disabled={pending} className="w-full">
          {pending ? "Salvando…" : "Salvar metas"}
        </Button>
      </CardContent>
    </Card>
  );
}
