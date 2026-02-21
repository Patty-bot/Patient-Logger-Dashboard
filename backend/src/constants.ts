export const SYMPTOM_TYPES = [
  "BREAST_PAIN",
  "LUMP_DETECTED",
  "SKIN_CHANGES",
  "NIPPLE_DISCHARGE",
  "SWELLING",
  "FATIGUE",
  "OTHER"
] as const;

export const SEX_VALUES = ["FEMALE", "MALE", "OTHER"] as const;

export type SymptomType = (typeof SYMPTOM_TYPES)[number];
export type Sex = (typeof SEX_VALUES)[number];

export const SYMPTOM_LABELS: Record<SymptomType, string> = {
  BREAST_PAIN: "Breast Pain",
  LUMP_DETECTED: "Lump Detected",
  SKIN_CHANGES: "Skin Changes",
  NIPPLE_DISCHARGE: "Nipple Discharge",
  SWELLING: "Swelling",
  FATIGUE: "Fatigue",
  OTHER: "Other"
};
