import { z } from "zod";
import { SEX_VALUES, SYMPTOM_TYPES } from "./constants.js";

export const createPatientSchema = z.object({
  name: z.string().trim().min(2).max(120),
  age: z.number().int().min(1).max(120),
  sex: z.enum(SEX_VALUES),
  contactInfo: z.string().trim().min(3).max(255)
});

export const createSymptomSchema = z.object({
  type: z.enum(SYMPTOM_TYPES),
  severity: z.number().int().min(1).max(5),
  occurredAt: z.coerce.date(),
  notes: z.string().trim().max(1000).optional()
});

export const symptomQuerySchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  type: z.enum(SYMPTOM_TYPES).optional(),
  severity: z.coerce.number().int().min(1).max(5).optional(),
  sortBy: z.enum(["occurredAt", "severity"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional()
});
