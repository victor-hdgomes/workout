"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarRange } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  PRESET_LABELS_PT,
  RANGE_PRESETS,
  presetToRange,
  type DateRange,
  type RangePreset,
} from "@/lib/range";

export function RangePicker({ value }: { value: DateRange }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [customFrom, setCustomFrom] = React.useState(value.from);
  const [customTo, setCustomTo] = React.useState(value.to);

  const apply = (next: DateRange) => {
    const params = new URLSearchParams(sp.toString());
    params.set("preset", next.preset);
    params.set("from", next.from);
    params.set("to", next.to);
    router.push(`?${params.toString()}`);
  };

  const handlePreset = (preset: RangePreset) => {
    if (preset === "custom") return;
    apply({ ...presetToRange(preset), preset });
  };

  const labelText =
    value.preset === "custom"
      ? `${format(parseISO(value.from), "dd MMM", { locale: ptBR })} – ${format(parseISO(value.to), "dd MMM yy", { locale: ptBR })}`
      : PRESET_LABELS_PT[value.preset];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="gap-2">
          <CalendarRange className="h-4 w-4" />
          <span className="capitalize">{labelText}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-2">
        <div className="grid gap-1">
          {RANGE_PRESETS.filter((p) => p !== "custom").map((p) => (
            <Button
              key={p}
              variant={value.preset === p ? "secondary" : "ghost"}
              size="sm"
              className="justify-start"
              onClick={() => handlePreset(p)}
            >
              {PRESET_LABELS_PT[p]}
            </Button>
          ))}
        </div>
        <Separator className="my-2" />
        <div className="space-y-2">
          <p className="px-1 text-xs text-muted-foreground">Personalizado</p>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
            />
            <Input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
            />
          </div>
          <Button
            size="sm"
            className="w-full"
            onClick={() =>
              apply({ from: customFrom, to: customTo, preset: "custom" })
            }
          >
            Aplicar
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
