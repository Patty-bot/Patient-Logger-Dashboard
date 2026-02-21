import { PrismaClient } from "@prisma/client";
import type { PatientRepository } from "./patientRepository.js";
import type {
  CreatePatientInput,
  CreateSymptomInput,
  Patient,
  SymptomEntry,
  SymptomFilters
} from "../types.js";

export class PrismaPatientRepository implements PatientRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createPatient(input: CreatePatientInput): Promise<Patient> {
    return this.prisma.patient.create({ data: input });
  }

  async listPatients(): Promise<Patient[]> {
    return this.prisma.patient.findMany({
      orderBy: { createdAt: "desc" }
    });
  }

  async getPatientById(id: string): Promise<Patient | null> {
    return this.prisma.patient.findUnique({ where: { id } });
  }

  async createSymptom(input: CreateSymptomInput): Promise<SymptomEntry> {
    return this.prisma.symptomEntry.create({
      data: {
        patientId: input.patientId,
        type: input.type,
        severity: input.severity,
        occurredAt: input.occurredAt,
        notes: input.notes?.trim() || null
      }
    });
  }

  async listSymptoms(patientId: string, filters: SymptomFilters): Promise<SymptomEntry[]> {
    const where = {
      patientId,
      ...(filters.type ? { type: filters.type } : {}),
      ...(filters.severity ? { severity: filters.severity } : {}),
      ...(filters.startDate || filters.endDate
        ? {
            occurredAt: {
              ...(filters.startDate ? { gte: filters.startDate } : {}),
              ...(filters.endDate ? { lte: filters.endDate } : {})
            }
          }
        : {})
    };

    const sortBy = filters.sortBy ?? "occurredAt";
    const sortOrder = filters.sortOrder ?? "desc";

    return this.prisma.symptomEntry.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder
      }
    });
  }
}
