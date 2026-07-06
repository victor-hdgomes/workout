"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Scale, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  deleteMeasurementAction,
  saveMeasurementAction,
} from "@/app/(app)/measurements/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Measurement } from "@/lib/db/types";

function todayISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function MeasurementsView({ measurements }: { measurements: Measurement[] }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [form, setForm] = React.useState({
    date: todayISO(),
    weight: "",
    body_fat: "",
    muscle_mass: "",
    visceral_fat: "",
    water_pct: "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async () => {
    if (!form.weight) return toast.error("Informe pelo menos o peso");
    setPending(true);
    const res = await saveMeasurementAction({
      date: form.date,
      weight: Number(form.weight),
      body_fat: form.body_fat ? Number(form.body_fat) : null,
      muscle_mass: form.muscle_mass ? Number(form.muscle_mass) : null,
      visceral_fat: form.visceral_fat ? Number(form.visceral_fat) : null,
      water_pct: form.water_pct ? Number(form.water_pct) : null,
      notes: null,
    });
    setPending(false);
    if (res?.error) return toast.error(res.error);
    toast.success("Medição salva!");
    setForm({ date: todayISO(), weight: "", body_fat: "", muscle_mass: "", visceral_fat: "", water_pct: "" });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Scale className="h-6 w-6" /> Medidas
        </h1>
        <p className="text-sm text-muted-foreground">
          Registre a bioimpedância — sempre no mesmo horário, em jejum.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Nova medição</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label>Data</Label>
              <Input type="date" value={form.date} onChange={set("date")} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Peso (kg) *</Label>
                <Input type="number" step="0.1" inputMode="decimal" value={form.weight} onChange={set("weight")} />
              </div>
              <div className="space-y-2">
                <Label>Gordura (%)</Label>
                <Input type="number" step="0.1" inputMode="decimal" value={form.body_fat} onChange={set("body_fat")} />
              </div>
              <div className="space-y-2">
                <Label>Músculo (kg)</Label>
                <Input type="number" step="0.1" inputMode="decimal" value={form.muscle_mass} onChange={set("muscle_mass")} />
              </div>
              <div className="space-y-2">
                <Label>G. visceral</Label>
                <Input type="number" step="0.5" inputMode="decimal" value={form.visceral_fat} onChange={set("visceral_fat")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Água (%)</Label>
              <Input type="number" step="0.1" inputMode="decimal" value={form.water_pct} onChange={set("water_pct")} />
            </div>
            <Button onClick={submit} disabled={pending} className="w-full">
              {pending ? "Salvando…" : "Salvar medição"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Histórico</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Peso</TableHead>
                    <TableHead className="text-right">Gordura</TableHead>
                    <TableHead className="text-right">Músculo</TableHead>
                    <TableHead className="text-right">Visceral</TableHead>
                    <TableHead className="text-right">Água</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {measurements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        Nenhuma medição ainda.
                      </TableCell>
                    </TableRow>
                  ) : (
                    measurements.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell>
                          {format(parseISO(m.date), "dd MMM yy", { locale: ptBR })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{m.weight} kg</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {m.body_fat != null ? `${m.body_fat}%` : "–"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {m.muscle_mass != null ? `${m.muscle_mass} kg` : "–"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {m.visceral_fat ?? "–"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {m.water_pct != null ? `${m.water_pct}%` : "–"}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={async () => {
                              if (!confirm("Apagar esta medição?")) return;
                              const res = await deleteMeasurementAction(m.id);
                              if (res?.error) toast.error(res.error);
                              else router.refresh();
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
