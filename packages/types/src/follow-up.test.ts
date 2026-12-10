import { test } from "node:test";
import assert from "node:assert/strict";
import { daysSinceLastContact, needsFollowUp } from "./follow-up";

const now = new Date("2026-12-10T12:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000);

test("aberta e parada há 7 dias pede follow-up", () => {
  assert.equal(
    needsFollowUp(
      { status: "APPLIED", appliedAt: daysAgo(7), followUpDates: [] },
      now,
    ),
    true,
  );
});

test("follow-up recente zera o relógio", () => {
  assert.equal(
    needsFollowUp(
      {
        status: "APPLIED",
        appliedAt: daysAgo(20),
        followUpDates: [daysAgo(2)],
      },
      now,
    ),
    false,
  );
});

test("candidatura encerrada nunca pede follow-up", () => {
  assert.equal(
    needsFollowUp(
      { status: "REJECTED", appliedAt: daysAgo(30), followUpDates: [] },
      now,
    ),
    false,
  );
});

test("conta dias desde o último contato", () => {
  assert.equal(
    daysSinceLastContact(
      { appliedAt: daysAgo(10), followUpDates: [daysAgo(3), daysAgo(5)] },
      now,
    ),
    3,
  );
});
