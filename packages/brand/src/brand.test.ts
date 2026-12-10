import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastTable } from './contrast';
import { renderThemeCss } from './render-css';
import { colors, toKebab } from './tokens';

const css = readFileSync(new URL('./theme.css', import.meta.url), 'utf8');

describe('paridade CSS <-> TS', () => {
  it('theme.css é exatamente o que tokens.ts gera (rode `pnpm --filter @repo/brand gen:css`)', () => {
    expect(css).toBe(renderThemeCss());
  });

  it('os dois esquemas têm o mesmo conjunto de tokens', () => {
    expect(Object.keys(colors.dark)).toEqual(Object.keys(colors.light));
  });

  it('todo token tem utilitário Tailwind ligado à variável', () => {
    for (const key of Object.keys(colors.light)) {
      const k = toKebab(key);
      expect(css).toContain(`--color-${k}: var(--app-${k});`);
    }
  });


  it('só hex #RRGGBB nos tokens (o contraste e os ícones gerados dependem disso)', () => {
    for (const scheme of ['light', 'dark'] as const) {
      for (const value of Object.values(colors[scheme])) expect(value).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });
});

describe('contraste WCAG AA', () => {
  it.each(contrastTable().map((r) => [`${r.use} (${r.scheme})`, r] as const))('%s', (_, row) => {
    expect(row.ratio, `${row.fg} sobre ${row.bg}`).toBeGreaterThanOrEqual(row.min);
  });
});
