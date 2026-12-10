/** Datas de calendário trafegam como "YYYY-MM-DD" (sem fuso) e são gravadas como meia-noite UTC. */
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseDate(value: string, field: string): Date {
  if (!DATE_RE.test(value))
    throw new Error(`${field}: use o formato AAAA-MM-DD`);
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value)
    throw new Error(`${field}: data inválida`);
  return d;
}

export function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
