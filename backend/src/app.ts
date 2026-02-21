import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { ZodError } from "zod";
import { createPatientSchema, createSymptomSchema, symptomQuerySchema } from "./validators.js";
import type { PatientRepository } from "./repositories/patientRepository.js";
import { PrismaPatientRepository } from "./repositories/prismaPatientRepository.js";
import { prisma } from "./db.js";
import { calculatePatientInsights } from "./services/insightsService.js";
import { swaggerSpec } from "./swagger.js";

/**
 * @openapi
 * /patients:
 *   post:
 *     summary: Register a patient
 *     tags: [Patients]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PatientInput'
 *     responses:
 *       201:
 *         description: Patient created
 */
/**
 * @openapi
 * /patients/{id}/symptoms:
 *   post:
 *     summary: Log symptom for a patient
 *     tags: [Symptoms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SymptomInput'
 *     responses:
 *       201:
 *         description: Symptom created
 */
/**
 * @openapi
 * /patients/{id}/symptoms:
 *   get:
 *     summary: Get symptoms with optional filters
 *     tags: [Symptoms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Symptom list
 */
/**
 * @openapi
 * /patients/{id}/insights:
 *   get:
 *     summary: Get symptom insights for a patient
 *     tags: [Insights]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Insight object
 */
export function createApp(repository?: PatientRepository) {
  const app = express();
  const repo = repository ?? new PrismaPatientRepository(prisma);

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "http://localhost:5173"
    })
  );
  app.use(express.json());
  app.use(morgan("dev"));
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.post("/patients", async (req, res, next) => {
    try {
      const data = createPatientSchema.parse(req.body);
      const patient = await repo.createPatient(data);
      res.status(201).json(patient);
    } catch (error) {
      next(error);
    }
  });

  app.get("/patients", async (_req, res, next) => {
    try {
      const patients = await repo.listPatients();
      res.status(200).json(patients);
    } catch (error) {
      next(error);
    }
  });

  app.post("/patients/:id/symptoms", async (req, res, next) => {
    try {
      const patient = await repo.getPatientById(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      const data = createSymptomSchema.parse(req.body);
      const symptom = await repo.createSymptom({
        patientId: req.params.id,
        ...data
      });
      return res.status(201).json(symptom);
    } catch (error) {
      return next(error);
    }
  });

  app.get("/patients/:id/symptoms", async (req, res, next) => {
    try {
      const patient = await repo.getPatientById(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      const filters = symptomQuerySchema.parse(req.query);
      const symptoms = await repo.listSymptoms(req.params.id, filters);
      res.status(200).json(symptoms);
    } catch (error) {
      next(error);
    }
  });

  app.get("/patients/:id/insights", async (req, res, next) => {
    try {
      const patient = await repo.getPatientById(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      const insights = await calculatePatientInsights(repo, req.params.id);
      res.status(200).json(insights);
    } catch (error) {
      next(error);
    }
  });

  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof ZodError) {
      return res.status(400).json({
        message: "Validation failed",
        issues: error.issues
      });
    }
    return res.status(500).json({
      message: "Internal server error"
    });
  });

  return app;
}
