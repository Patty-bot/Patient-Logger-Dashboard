import { randomUUID } from "node:crypto";
import type { PatientRepository } from "./patientRepository.js";
import type {
  CreatePatientInput,
  CreateSymptomInput,
  Patient,
  SymptomEntry,
  SymptomFilters
} from "../types.js";

export class InMemoryPatientRepository implements PatientRepository {
  private patients: Patient[] = [];
  private symptoms: SymptomEntry[] = [];

  async createPatient(input: CreatePatientInput): Promise<Patient> {
    const patient: Patient = {
      id: randomUUID(),
      createdAt: new Date(),
      ...input
    };
    this.patients.unshift(patient);
    return patient;
  }

  async listPatients(): Promise<Patient[]> {
    return [...this.patients];
  }

  async getPatientById(id: string): Promise<Patient | null> {
    return this.patients.find((item) => item.id === id) ?? null;
  }

  async createSymptom(input: CreateSymptomInput): Promise<SymptomEntry> {
    const entry: SymptomEntry = {
      id: randomUUID(),
      createdAt: new Date(),
      patientId: input.patientId,
      type: input.type,
      severity: input.severity,
      occurredAt: input.occurredAt,
      notes: input.notes?.trim() || null
    };
    this.symptoms.push(entry);
    return entry;
  }

  async listSymptoms(patientId: string, filters: SymptomFilters): Promise<SymptomEntry[]> {
    const filtered = this.symptoms.filter((item) => {
      if (item.patientId !== patientId) return false;
      if (filters.type && item.type !== filters.type) return false;
      if (filters.severity && item.severity !== filters.severity) return false;
      if (filters.startDate && item.occurredAt < filters.startDate) return false;
      if (filters.endDate && item.occurredAt > filters.endDate) return false;
      return true;
    });

    const sortBy = filters.sortBy ?? "occurredAt";
    const sortOrder = filters.sortOrder ?? "desc";
    filtered.sort((a, b) => {
      const left = sortBy === "severity" ? a.severity : a.occurredAt.getTime();
      const right = sortBy === "severity" ? b.severity : b.occurredAt.getTime();
      return sortOrder === "asc" ? left - right : right - left;
    });

    return filtered;
  }
}
