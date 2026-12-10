"use client";

import { useFormAction } from "@/lib/use-form-action";
import {
  APPLICATION_CHANNELS,
  CHANNEL_LABELS,
  DIRECTION_LABELS,
  FOLLOW_UP_DIRECTIONS,
} from "@repo/types";
import { Button } from "@repo/ui/components/button";
import { FormSelect } from "@repo/ui/components/form-select";
import { Input } from "@repo/ui/components/input";
import { Notice } from "@repo/ui/components/notice";
import { Textarea } from "@repo/ui/components/textarea";
import { addFollowUp, type FormState } from "@/app/actions";

export function FollowUpForm({
  applicationId,
  today,
  defaultChannel,
}: {
  applicationId: string;
  today: string;
  defaultChannel: string;
}) {
  const [state, onSubmit, pending] = useFormAction<FormState>(
    addFollowUp,
    {},
    { resetOnSuccess: true },
  );

  return (
    <form
      onSubmit={onSubmit}
      className="grid grid-cols-1 gap-3 md:grid-cols-4"
    >
      <input type="hidden" name="applicationId" value={applicationId} />
      {state.error && (
        <Notice tone="danger" className="md:col-span-4">
          {state.error}
        </Notice>
      )}
      <Input
        className="bg-card"
        type="date"
        name="date"
        defaultValue={today}
        required
        aria-label="Data"
      />
      <FormSelect
        name="direction"
        defaultValue="SENT"
        aria-label="Tipo"
        options={FOLLOW_UP_DIRECTIONS.map((d) => ({
          value: d,
          label: DIRECTION_LABELS[d],
        }))}
      />
      <FormSelect
        name="channel"
        defaultValue={defaultChannel}
        aria-label="Canal"
        options={APPLICATION_CHANNELS.map((c) => ({
          value: c,
          label: CHANNEL_LABELS[c],
        }))}
      />
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Salvando…" : "Registrar contato"}
      </Button>
      <Textarea
        className="bg-card md:col-span-4"
        name="note"
        placeholder="O que foi dito (opcional)"
        aria-label="Anotação"
      />
    </form>
  );
}
