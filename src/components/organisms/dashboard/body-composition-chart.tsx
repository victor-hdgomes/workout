"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Measurement } from "@/lib/db/types";

export function BodyCompositionChart({
  measurements,
  goalWeight,
}: {
  measurements: Measurement[];
  goalWeight: number | null;
}) {
  const data = measurements.map((m) => ({
    date: format(parseISO(m.date), "dd MMM", { locale: ptBR }),
    Peso: m.weight,
    "Massa muscular": m.muscle_mass,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Peso × Massa muscular</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[260px] w-full">
          {data.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  domain={["dataMin - 2", "dataMax + 2"]}
                  tickFormatter={(v) => `${v}`}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--popover-foreground)",
                  }}
                  formatter={(v) => `${v} kg`}
                />
                <Legend />
                {goalWeight != null ? (
                  <ReferenceLine
                    y={goalWeight}
                    stroke="var(--color-income)"
                    strokeDasharray="5 4"
                    label={{
                      value: `meta ${goalWeight} kg`,
                      fill: "var(--color-income)",
                      fontSize: 11,
                      position: "insideTopRight",
                    }}
                  />
                ) : null}
                <Line
                  type="monotone"
                  dataKey="Peso"
                  stroke="var(--chart-5)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="Massa muscular"
                  stroke="var(--color-income)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      Sem dados no período
    </div>
  );
}
