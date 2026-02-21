import axios from "axios";
import { API_BASE_URL } from "./constants";
import type { Insights, Patient, Sex, SymptomEntry, SymptomType } from "./types";

const api = axios.create({
  baseURL: API_BASE_URL
});

export async function fetchPatients() {
  const response = await api.get<Patient[]>("/patients");
  return response.data;
}

export async function createPatient(payload: {
  name: string;
  age: number;
  sex: Sex;
  contactInfo: string;
}) {
  const response = await api.post<Patient>("/patients", payload);
  return response.data;
}

export async function createSymptom(
  patientId: string,
  payload: {
    type: SymptomType;
    severity: number;
    occurredAt: string;
    notes?: string;
  }
) {
  const response = await api.post<SymptomEntry>(`/patients/${patientId}/symptoms`, payload);
  return response.data;
}

export async function fetchSymptoms(
  patientId: string,
  filters: {
    startDate?: string;
    endDate?: string;
    type?: SymptomType;
    severity?: number;
    sortBy?: "occurredAt" | "severity";
    sortOrder?: "asc" | "desc";
  }
) {
  const response = await api.get<SymptomEntry[]>(`/patients/${patientId}/symptoms`, {
    params: filters
  });
  return response.data;
}

export async function fetchInsights(patientId: string) {
  const response = await api.get<Insights>(`/patients/${patientId}/insights`);
  return response.data;
}
