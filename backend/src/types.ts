import type { Sex, SymptomType } from "./constants.js";

export interface Patient {
  id: string;
  name: string;
  age: number;
  sex: Sex;
  contactInfo: string;
  createdAt: Date;
}

export interface SymptomEntry {
  id: string;
  patientId: string;
  type: SymptomType;
  severity: number;
  occurredAt: Date;
  notes: string | null;
  createdAt: Date;
}

export interface SymptomFilters {
  startDate?: Date;
  endDate?: Date;
  type?: SymptomType;
  severity?: number;
  sortBy?: "occurredAt" | "severity";
  sortOrder?: "asc" | "desc";
}

export interface CreatePatientInput {
  name: string;
  age: number;
  sex: Sex;
  contactInfo: string;
}

export interface CreateSymptomInput {
  patientId: string;
  type: SymptomType;
  severity: number;
  occurredAt: Date;
  notes?: string;
}
