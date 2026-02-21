import { describe, expect, it } from "vitest";
import { InMemoryPatientRepository } from "../src/repositories/inMemoryPatientRepository.js";
import { calculatePatientInsights } from "../src/services/insightsService.js";

function dateFrom(base: Date, dayOffset: number) {
  const value = new Date(base);
  value.setDate(value.getDate() + dayOffset);
  return value;
}

describe("calculatePatientInsights", () => {
  it("returns sensible defaults when no symptoms exist", async () => {
    const repo = new InMemoryPatientRepository();
    const patient = await repo.createPatient({
      name: "No Data",
      age: 25,
      sex: "FEMALE",
      contactInfo: "none@example.com"
    });

    const insights = await calculatePatientInsights(repo, patient.id, new Date("2026-02-21T12:00:00.000Z"));

    expect(insights.topSymptom).toBeNull();
    expect(insights.alert).toBe(false);
    expect(insights.severityTrend).toBe("insufficient_data");
  });

  it("marks worsening trend and alert when recent severe entries accumulate", async () => {
    const repo = new InMemoryPatientRepository();
    const patient = await repo.createPatient({
      name: "Trend Patient",
      age: 42,
      sex: "FEMALE",
      contactInfo: "trend@example.com"
    });

    const now = new Date("2026-02-21T12:00:00.000Z");

    await repo.createSymptom({
      patientId: patient.id,
      type: "FATIGUE",
      severity: 2,
      occurredAt: dateFrom(now, -12)
    });
    await repo.createSymptom({
      patientId: patient.id,
      type: "BREAST_PAIN",
      severity: 2,
      occurredAt: dateFrom(now, -10)
    });

    await repo.createSymptom({
      patientId: patient.id,
      type: "BREAST_PAIN",
      severity: 4,
      occurredAt: dateFrom(now, -3)
    });
    await repo.createSymptom({
      patientId: patient.id,
      type: "BREAST_PAIN",
      severity: 4,
      occurredAt: dateFrom(now, -2)
    });
    await repo.createSymptom({
      patientId: patient.id,
      type: "LUMP_DETECTED",
      severity: 5,
      occurredAt: dateFrom(now, -1)
    });

    const insights = await calculatePatientInsights(repo, patient.id, now);

    expect(insights.topSymptom).toBe("Breast Pain");
    expect(insights.severityTrend).toBe("worsening");
    expect(insights.alert).toBe(true);
    expect(insights.averages.recent7Days).toBeGreaterThan(insights.averages.previous7Days ?? 0);
  });
});
