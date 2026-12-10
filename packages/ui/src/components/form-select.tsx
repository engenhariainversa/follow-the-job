"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@repo/ui/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";

/** Valor interno da opção vazia: o Radix não aceita `value=""` num item. */
const EMPTY = "__empty__";

export interface FormSelectOption {
  value: string;
  label: string;
}

/**
 * O `Select` do shadcn num `<form>` comum (server action, GET de filtro), no lugar do select nativo.
 *
 * - O valor vai num `<input type="hidden" name>`: o `FormData` recebe exatamente o que o select nativo
 *   mandava, inclusive `""` na opção vazia (`emptyLabel`), que o Radix não permite como item.
 * - `form.reset()` volta ao `defaultValue`, como o nativo.
 */
export function FormSelect({
  name,
  options,
  defaultValue = "",
  emptyLabel,
  placeholder,
  id,
  className,
  disabled,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
}: {
  name: string;
  options: readonly FormSelectOption[];
  defaultValue?: string;
  /** Rótulo da opção sem valor ("Todos os status", "— nenhum —"). Sem ele não há opção vazia. */
  emptyLabel?: string;
  placeholder?: string;
  id?: string;
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-describedby"?: string;
}) {
  const initial = defaultValue === "" && emptyLabel !== undefined ? EMPTY : defaultValue;
  const [value, setValue] = useState(initial);
  const hiddenRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const form = hiddenRef.current?.form;
    if (!form) return;
    const onReset = () => setValue(initial);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [initial]);

  return (
    <>
      <Select value={value || undefined} onValueChange={setValue} disabled={disabled}>
        <SelectTrigger
          id={id}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          className={cn("w-full bg-card", className)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {emptyLabel !== undefined && <SelectItem value={EMPTY}>{emptyLabel}</SelectItem>}
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <input ref={hiddenRef} type="hidden" name={name} value={value === EMPTY ? "" : value} />
    </>
  );
}
