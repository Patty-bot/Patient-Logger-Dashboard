# Patient Symptom Logger & Insights Dashboard

Full-stack technical challenge submission for the CheckMe Software Development Intern role.

## Project Overview

This application allows:
- Registering patients
- Logging symptom entries
- Viewing symptom history with filters and sorting
- Visualizing severity over time
- Computing patient-level insights and alerts from backend business logic

## Tech Stack

- Backend: Node.js + Express + TypeScript + Prisma
- Frontend: React + Vite + TypeScript + Recharts
- Database: PostgreSQL
- API docs: Swagger/OpenAPI at `/docs`
- Testing: Vitest + Supertest (unit + integration)
- Containerization: Docker + Docker Compose

## Database Choice Justification

PostgreSQL was chosen because:
- the symptom/patient schema is strongly relational
- filtering by date ranges and severity benefits from SQL indexes
- structured constraints (enums, types, relations) help reduce invalid healthcare data

## Implemented API Endpoints

- `POST /patients` register patient
- `GET /patients` list patients
- `POST /patients/:id/symptoms` log symptom
- `GET /patients/:id/symptoms` retrieve history with optional filters:
  - `startDate`
  - `endDate`
  - `type`
  - `severity`
  - `sortBy` (`occurredAt|severity`)
  - `sortOrder` (`asc|desc`)
- `GET /patients/:id/insights` computed insights:
  - top symptom in the last 30 days
  - severity trend comparing recent 7 days vs previous 7 days
  - alert flag when severity >= 4 occurs at least 3 times in recent 7 days

## Edge Case Handling

- no symptom history: `topSymptom: null`, `alert: false`, trend defaults safely
- missing patient ID: returns `404` not found
- invalid inputs: validated with Zod and returned as `400`

## Local Setup (Without Docker)

### 1. Start PostgreSQL

Run PostgreSQL locally on port `5432` with:
- database: `checkme`
- username: `postgres`
- password: `postgres`

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

Backend runs on `http://localhost:3000`  
Swagger docs: `http://localhost:3000/docs`

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

## Docker Setup

From the repository root:

```bash
docker compose up --build
```

Services:
- frontend: `http://localhost:5173`
- backend: `http://localhost:3000`
- db: `localhost:5432`

## Testing

Backend tests:

```bash
cd backend
npm test
```

Includes:
- unit tests for insights calculation logic
- integration tests for core API route behavior

## Rubric Alignment Summary

- API Design & Data Modeling: Prisma schema, validation, status codes, structured routes
- Business Logic: deterministic insights service with edge-case defaults
- Frontend Functionality: form input, filters, sortable API-backed history, chart, insights panel
- Code Quality: modular layers (routes/repo/service), strict TypeScript, test coverage on core logic
- Bonus: tests + Docker Compose + Swagger

## Assumptions and Decisions

- Added `GET /patients` for practical frontend selection workflow.
- Symptom type values are strict enums matching the challenge list.
- No authentication implemented (per challenge base requirements).
