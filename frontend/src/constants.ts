import type { SymptomType } from "./types";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const SYMPTOM_OPTIONS: Array<{ value: SymptomType; label: string }> = [
  { value: "BREAST_PAIN", label: "Breast Pain" },
  { value: "LUMP_DETECTED", label: "Lump Detected" },
  { value: "SKIN_CHANGES", label: "Skin Changes" },
  { value: "NIPPLE_DISCHARGE", label: "Nipple Discharge" },
  { value: "SWELLING", label: "Swelling" },
  { value: "FATIGUE", label: "Fatigue" },
  { value: "OTHER", label: "Other" }
];

export const SEX_OPTIONS = [
  { value: "FEMALE", label: "Female" },
  { value: "MALE", label: "Male" },
  { value: "OTHER", label: "Other" }
] as const;
