import swaggerJsdoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Patient Symptom Logger API",
      version: "1.0.0",
      description: "REST API for patient symptom logging and insights."
    },
    servers: [
      {
        url: "http://localhost:3000"
      }
    ],
    components: {
      schemas: {
        PatientInput: {
          type: "object",
          required: ["name", "age", "sex", "contactInfo"],
          properties: {
            name: { type: "string", example: "Jane Doe" },
            age: { type: "integer", example: 34, minimum: 1, maximum: 120 },
            sex: { type: "string", enum: ["FEMALE", "MALE", "OTHER"] },
            contactInfo: { type: "string", example: "jane@example.com" }
          }
        },
        SymptomInput: {
          type: "object",
          required: ["type", "severity", "occurredAt"],
          properties: {
            type: {
              type: "string",
              enum: [
                "BREAST_PAIN",
                "LUMP_DETECTED",
                "SKIN_CHANGES",
                "NIPPLE_DISCHARGE",
                "SWELLING",
                "FATIGUE",
                "OTHER"
              ]
            },
            severity: { type: "integer", minimum: 1, maximum: 5, example: 4 },
            occurredAt: { type: "string", format: "date-time" },
            notes: { type: "string" }
          }
        }
      }
    }
  },
  apis: ["src/app.ts"]
});
