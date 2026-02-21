export type Sex = "FEMALE" | "MALE" | "OTHER";
export type SymptomType =
  | "BREAST_PAIN"
  | "LUMP_DETECTED"
  | "SKIN_CHANGES"
  | "NIPPLE_DISCHARGE"
  | "SWELLING"
  | "FATIGUE"
  | "OTHER";

export interface Patient {
  id: string;
  name: string;
  age: number;
  sex: Sex;
  contactInfo: string;
  createdAt: string;
}

export interface SymptomEntry {
  id: string;
  patientId: string;
  type: SymptomType;
  severity: number;
  occurredAt: string;
  notes: string | null;
  createdAt: string;
}

export interface Insights {
  topSymptom: string | null;
  severityTrend: "worsening" | "improving" | "stable" | "insufficient_data";
  averages: {
    recent7Days: number | null;
    previous7Days: number | null;
  };
  alert: boolean;
}
