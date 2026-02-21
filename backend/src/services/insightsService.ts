import type { PatientRepository } from "../repositories/patientRepository.js";
import { SYMPTOM_LABELS, type SymptomType } from "../constants.js";

export type SeverityTrend = "worsening" | "improving" | "stable" | "insufficient_data";

export interface PatientInsights {
  topSymptom: string | null;
  severityTrend: SeverityTrend;
  averages: {
    recent7Days: number | null;
    previous7Days: number | null;
  };
  alert: boolean;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  const total = values.reduce((sum, item) => sum + item, 0);
  return Number((total / values.length).toFixed(2));
}

function normalizeDate(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function calculatePatientInsights(
  repo: PatientRepository,
  patientId: string,
  nowInput = new Date()
): Promise<PatientInsights> {
  const now = new Date(nowInput);
  const startOfToday = normalizeDate(now);

  const recent7Start = new Date(startOfToday);
  recent7Start.setDate(recent7Start.getDate() - 6);

  const previous7Start = new Date(recent7Start);
  previous7Start.setDate(previous7Start.getDate() - 7);

  const last30Start = new Date(startOfToday);
  last30Start.setDate(last30Start.getDate() - 29);

  const recent7Entries = await repo.listSymptoms(patientId, {
    startDate: recent7Start,
    endDate: now
  });

  const previous7Entries = await repo.listSymptoms(patientId, {
    startDate: previous7Start,
    endDate: new Date(recent7Start.getTime() - 1)
  });

  const last30Entries = await repo.listSymptoms(patientId, {
    startDate: last30Start,
    endDate: now
  });

  let topSymptom: string | null = null;
  if (last30Entries.length > 0) {
    const frequency = last30Entries.reduce<Record<SymptomType, number>>(
      (acc, entry) => {
        acc[entry.type] = (acc[entry.type] ?? 0) + 1;
        return acc;
      },
      {
        BREAST_PAIN: 0,
        LUMP_DETECTED: 0,
        SKIN_CHANGES: 0,
        NIPPLE_DISCHARGE: 0,
        SWELLING: 0,
        FATIGUE: 0,
        OTHER: 0
      }
    );

    const topType = Object.entries(frequency)
      .sort((a, b) => {
        if (b[1] !== a[1]) return b[1] - a[1];
        return a[0].localeCompare(b[0]);
      })
      .find((item) => item[1] > 0)?.[0] as SymptomType | undefined;

    topSymptom = topType ? SYMPTOM_LABELS[topType] : null;
  }

  const recentAvg = average(recent7Entries.map((entry) => entry.severity));
  const previousAvg = average(previous7Entries.map((entry) => entry.severity));

  let severityTrend: SeverityTrend = "insufficient_data";
  if (recentAvg !== null && previousAvg !== null) {
    if (recentAvg > previousAvg) severityTrend = "worsening";
    else if (recentAvg < previousAvg) severityTrend = "improving";
    else severityTrend = "stable";
  } else if (recentAvg !== null && previousAvg === null) {
    severityTrend = "stable";
  } else if (recentAvg === null && previousAvg !== null) {
    severityTrend = "stable";
  }

  const alertCount = recent7Entries.filter((entry) => entry.severity >= 4).length;

  return {
    topSymptom,
    severityTrend,
    averages: {
      recent7Days: recentAvg,
      previous7Days: previousAvg
    },
    alert: alertCount >= 3
  };
}
