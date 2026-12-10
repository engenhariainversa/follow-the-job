"use client";

import { useFormAction } from "@/lib/use-form-action";
import {
  APPLICATION_CHANNELS,
  CHANNEL_LABELS,
  DIRECTION_LABELS,
  FOLLOW_UP_DIRECTIONS,
} from "@repo/types";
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
    <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-4">
      <input type="hidden" name="applicationId" value={applicationId} />
      {state.error && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700 md:col-span-4">
          {state.error}
        </p>
      )}
      <input
        className="input"
        type="date"
        name="date"
        defaultValue={today}
        required
        aria-label="Data"
      />
      <select
        className="input"
        name="direction"
        defaultValue="SENT"
        aria-label="Tipo"
      >
        {FOLLOW_UP_DIRECTIONS.map((d) => (
          <option key={d} value={d}>
            {DIRECTION_LABELS[d]}
          </option>
        ))}
      </select>
      <select
        className="input"
        name="channel"
        defaultValue={defaultChannel}
        aria-label="Canal"
      >
        {APPLICATION_CHANNELS.map((c) => (
          <option key={c} value={c}>
            {CHANNEL_LABELS[c]}
          </option>
        ))}
      </select>
      <button className="btn" disabled={pending}>
        {pending ? "Salvando…" : "Registrar contato"}
      </button>
      <textarea
        className="input md:col-span-4"
        name="note"
        placeholder="O que foi dito (opcional)"
      />
    </form>
  );
}
