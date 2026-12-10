import { toModel } from "./applications.service";

const base = {
  id: "a1",
  company: "Acme",
  role: "Dev",
  jobUrl: null,
  location: null,
  salary: null,
  appliedAt: new Date("2026-12-01T00:00:00Z"),
  status: "APPLIED" as const,
  origin: "ACTIVE" as const,
  originDetail: null,
  channel: "FORM" as const,
  channelDetail: null,
  resumeId: null,
  resume: null,
  answers: null,
  contactName: null,
  contactEmail: null,
  respondedAt: null,
  responseSummary: null,
  notes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  followUps: [],
};

describe("toModel", () => {
  it("formata datas e calcula follow-up pendente", () => {
    const m = toModel(base, new Date("2026-12-10T12:00:00Z"));
    expect(m.appliedAt).toBe("2026-12-01");
    expect(m.needsFollowUp).toBe(true);
    expect(m.daysSinceLastContact).toBe(9);
  });

  it("um follow-up recente tira o alerta", () => {
    const m = toModel(
      {
        ...base,
        followUps: [
          {
            id: "f1",
            applicationId: "a1",
            date: new Date("2026-12-08T00:00:00Z"),
            direction: "SENT",
            channel: "EMAIL",
            note: null,
            createdAt: new Date(),
          },
        ],
      },
      new Date("2026-12-10T12:00:00Z"),
    );
    expect(m.needsFollowUp).toBe(false);
    expect(m.followUps[0]!.date).toBe("2026-12-08");
  });
});
