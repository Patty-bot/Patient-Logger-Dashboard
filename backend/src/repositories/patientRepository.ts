import type {
  CreatePatientInput,
  CreateSymptomInput,
  Patient,
  SymptomEntry,
  SymptomFilters
} from "../types.js";

export interface PatientRepository {
  createPatient(input: CreatePatientInput): Promise<Patient>;
  listPatients(): Promise<Patient[]>;
  getPatientById(id: string): Promise<Patient | null>;
  createSymptom(input: CreateSymptomInput): Promise<SymptomEntry>;
  listSymptoms(patientId: string, filters: SymptomFilters): Promise<SymptomEntry[]>;
}
