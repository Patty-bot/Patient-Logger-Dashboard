import { useEffect, useMemo, useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  createPatient,
  createSymptom,
  fetchInsights,
  fetchPatients,
  fetchSymptoms
} from "./api";
import { SEX_OPTIONS, SYMPTOM_OPTIONS } from "./constants";
import type { Insights, Patient, SymptomEntry, SymptomType } from "./types";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
}

function trendLabel(value: Insights["severityTrend"]) {
  if (value === "worsening") return "Worsening";
  if (value === "improving") return "Improving";
  if (value === "stable") return "Stable";
  return "Insufficient Data";
}

export default function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [symptoms, setSymptoms] = useState<SymptomEntry[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const [newPatient, setNewPatient] = useState({
    name: "",
    age: 30,
    sex: "FEMALE" as Patient["sex"],
    contactInfo: ""
  });

  const [symptomForm, setSymptomForm] = useState({
    type: "BREAST_PAIN" as SymptomType,
    severity: 3,
    occurredAt: new Date().toISOString().slice(0, 10),
    notes: ""
  });

  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    type: "",
    severity: "",
    sortBy: "occurredAt" as "occurredAt" | "severity",
    sortOrder: "desc" as "asc" | "desc"
  });

  async function refreshPatients() {
    const data = await fetchPatients();
    setPatients(data);
    if (!selectedPatientId && data.length > 0) {
      setSelectedPatientId(data[0].id);
    }
  }

  async function loadPatientData(patientId: string) {
    const symptomData = await fetchSymptoms(patientId, {
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
      type: (filters.type as SymptomType) || undefined,
      severity: filters.severity ? Number(filters.severity) : undefined,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder
    });
    const insightData = await fetchInsights(patientId);
    setSymptoms(symptomData);
    setInsights(insightData);
  }

  useEffect(() => {
    setLoading(true);
    refreshPatients()
      .catch(() => setError("Unable to load patients. Check backend connection."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedPatientId) return;
    setLoading(true);
    loadPatientData(selectedPatientId)
      .catch(() => setError("Unable to load patient dashboard data."))
      .finally(() => setLoading(false));
  }, [selectedPatientId, filters]);

  const chartData = useMemo(
    () =>
      [...symptoms]
        .sort((a, b) => new Date(a.occurredAt).getTime() - new Date(b.occurredAt).getTime())
        .map((entry) => ({
          date: formatDate(entry.occurredAt),
          severity: entry.severity
        })),
    [symptoms]
  );

  const selectedPatient = patients.find((patient) => patient.id === selectedPatientId) ?? null;

  async function onCreatePatient(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const created = await createPatient({
        ...newPatient,
        age: Number(newPatient.age)
      });
      await refreshPatients();
      setSelectedPatientId(created.id);
      setNewPatient({ name: "", age: 30, sex: "FEMALE", contactInfo: "" });
    } catch {
      setError("Could not create patient. Please check your input values.");
    }
  }

  async function onCreateSymptom(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedPatientId) return;
    setError("");
    try {
      await createSymptom(selectedPatientId, {
        ...symptomForm,
        severity: Number(symptomForm.severity),
        occurredAt: new Date(symptomForm.occurredAt).toISOString()
      });
      await loadPatientData(selectedPatientId);
      setSymptomForm((prev) => ({ ...prev, notes: "" }));
    } catch {
      setError("Could not log symptom entry.");
    }
  }

  return (
    <main className="app">
      <header className="header">
        <h1>Patient Symptom Logger & Insights Dashboard</h1>
        <p>Track symptom progression and surface clinical alerts quickly.</p>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="grid">
        <article className="card">
          <h2>Register Patient</h2>
          <form onSubmit={onCreatePatient} className="form">
            <label>
              Name
              <input
                required
                value={newPatient.name}
                onChange={(event) => setNewPatient((prev) => ({ ...prev, name: event.target.value }))}
              />
            </label>
            <label>
              Age
              <input
                required
                type="number"
                min={1}
                max={120}
                value={newPatient.age}
                onChange={(event) => setNewPatient((prev) => ({ ...prev, age: Number(event.target.value) }))}
              />
            </label>
            <label>
              Sex
              <select
                value={newPatient.sex}
                onChange={(event) =>
                  setNewPatient((prev) => ({ ...prev, sex: event.target.value as Patient["sex"] }))
                }
              >
                {SEX_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Contact Info
              <input
                required
                value={newPatient.contactInfo}
                onChange={(event) =>
                  setNewPatient((prev) => ({ ...prev, contactInfo: event.target.value }))
                }
              />
            </label>
            <button type="submit">Create Patient</button>
          </form>
        </article>

        <article className="card">
          <h2>Patient Context</h2>
          <label>
            Select Patient
            <select
              value={selectedPatientId}
              onChange={(event) => setSelectedPatientId(event.target.value)}
              disabled={patients.length === 0}
            >
              {patients.length === 0 && <option value="">No patients yet</option>}
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} ({patient.age})
                </option>
              ))}
            </select>
          </label>
          {selectedPatient && (
            <div className="patient-meta">
              <p>
                <strong>Sex:</strong> {selectedPatient.sex}
              </p>
              <p>
                <strong>Contact:</strong> {selectedPatient.contactInfo}
              </p>
            </div>
          )}
        </article>
      </section>

      {selectedPatientId && (
        <>
          <section className="grid">
            <article className="card">
              <h2>Symptom Logging Form</h2>
              <form onSubmit={onCreateSymptom} className="form">
                <label>
                  Symptom Type
                  <select
                    value={symptomForm.type}
                    onChange={(event) =>
                      setSymptomForm((prev) => ({ ...prev, type: event.target.value as SymptomType }))
                    }
                  >
                    {SYMPTOM_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Severity ({symptomForm.severity})
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={symptomForm.severity}
                    onChange={(event) =>
                      setSymptomForm((prev) => ({ ...prev, severity: Number(event.target.value) }))
                    }
                  />
                </label>
                <label>
                  Date
                  <input
                    type="date"
                    required
                    value={symptomForm.occurredAt}
                    onChange={(event) =>
                      setSymptomForm((prev) => ({ ...prev, occurredAt: event.target.value }))
                    }
                  />
                </label>
                <label>
                  Notes (Optional)
                  <textarea
                    value={symptomForm.notes}
                    onChange={(event) => setSymptomForm((prev) => ({ ...prev, notes: event.target.value }))}
                  />
                </label>
                <button type="submit">Log Symptom</button>
              </form>
            </article>

            <article className="card">
              <h2>Insights Panel</h2>
              {insights ? (
                <div className="insights">
                  <p>
                    <strong>Top Symptom (30 days):</strong> {insights.topSymptom ?? "No data"}
                  </p>
                  <p>
                    <strong>Severity Trend:</strong> {trendLabel(insights.severityTrend)}
                  </p>
                  <p>
                    <strong>Recent 7-day Average:</strong> {insights.averages.recent7Days ?? "N/A"}
                  </p>
                  <p>
                    <strong>Prior 7-day Average:</strong> {insights.averages.previous7Days ?? "N/A"}
                  </p>
                  <p className={insights.alert ? "alert" : "safe"}>
                    <strong>Alert Flag:</strong> {insights.alert ? "TRUE" : "FALSE"}
                  </p>
                </div>
              ) : (
                <p>No insight data yet.</p>
              )}
            </article>
          </section>

          <section className="card">
            <h2>Symptom History View</h2>
            <div className="filters">
              <label>
                Start Date
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(event) => setFilters((prev) => ({ ...prev, startDate: event.target.value }))}
                />
              </label>
              <label>
                End Date
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(event) => setFilters((prev) => ({ ...prev, endDate: event.target.value }))}
                />
              </label>
              <label>
                Symptom Type
                <select
                  value={filters.type}
                  onChange={(event) => setFilters((prev) => ({ ...prev, type: event.target.value }))}
                >
                  <option value="">All</option>
                  {SYMPTOM_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Severity
                <select
                  value={filters.severity}
                  onChange={(event) => setFilters((prev) => ({ ...prev, severity: event.target.value }))}
                >
                  <option value="">All</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                </select>
              </label>
              <label>
                Sort By
                <select
                  value={filters.sortBy}
                  onChange={(event) =>
                    setFilters((prev) => ({ ...prev, sortBy: event.target.value as "occurredAt" | "severity" }))
                  }
                >
                  <option value="occurredAt">Date</option>
                  <option value="severity">Severity</option>
                </select>
              </label>
              <label>
                Sort Order
                <select
                  value={filters.sortOrder}
                  onChange={(event) =>
                    setFilters((prev) => ({ ...prev, sortOrder: event.target.value as "asc" | "desc" }))
                  }
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </label>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Severity</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {symptoms.map((entry) => (
                    <tr key={entry.id}>
                      <td>{formatDate(entry.occurredAt)}</td>
                      <td>{SYMPTOM_OPTIONS.find((item) => item.value === entry.type)?.label ?? entry.type}</td>
                      <td>{entry.severity}</td>
                      <td>{entry.notes || "-"}</td>
                    </tr>
                  ))}
                  {symptoms.length === 0 && (
                    <tr>
                      <td colSpan={4}>No symptom entries match current filters.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>Severity Chart</h2>
            {loading ? (
              <p>Loading chart...</p>
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <LineChart data={chartData}>
                    <XAxis dataKey="date" />
                    <YAxis domain={[1, 5]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="severity" stroke="#1b6ca8" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
