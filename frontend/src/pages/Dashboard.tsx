import React, { useState } from "react";
import { ImpactTable } from "../components/ImpactTable";
import { ImpactCharts } from "../components/ImpactCharts";
import { ExplainabilityPanel } from "../components/ExplainabilityPanel";

const API_BASE = "http://localhost:8000";

export const Dashboard: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<any[]>([]);
  const [summary, setSummary] = useState<any | null>(null);
  const [selectedOrg, setSelectedOrg] = useState<any | null>(null);

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/upload-data`, {
      method: "POST",
      body: formData,
    });
    await res.json();

    const impactRes = await fetch(`${API_BASE}/analytics/impact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ top_n_anomalies: 50 }),
    });
    const impactJson = await impactRes.json();
    setData(impactJson.rows || []);
    setSummary(impactJson.summary || null);
  };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, background: "#0f172a", minHeight: "100vh", color: "#e5e7eb" }}>
      <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 4 }}>Nonprofit Impact Analytics</h1>
      <p style={{ marginBottom: 24, color: "#9ca3af" }}>
        Analyze program impact, detect reporting inconsistencies, and generate transparent funder-ready insights.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: 24,
          alignItems: "flex-start",
          marginBottom: 24,
        }}
      >
        <div
          style={{
            background: "#020617",
            borderRadius: 16,
            padding: 20,
            border: "1px solid #1f2937",
          }}
        >
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Upload program data</h2>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{ marginBottom: 12 }}
          />
          <br />
          <button
            onClick={handleUpload}
            disabled={!file}
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              border: "none",
              background: file ? "linear-gradient(to right, #22c55e, #16a34a)" : "#374151",
              color: "white",
              cursor: file ? "pointer" : "not-allowed",
              fontWeight: 600,
            }}
          >
            Run impact analytics
          </button>
          {summary && (
            <div style={{ marginTop: 16, display: "flex", gap: 16 }}>
              <div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>Organizations</div>
                <div style={{ fontSize: 20, fontWeight: 600 }}>{summary.total_organizations}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>Flagged anomalies</div>
                <div style={{ fontSize: 20, fontWeight: 600 }}>{summary.anomalous_organizations}</div>
              </div>
            </div>
          )}
        </div>

        <ExplainabilityPanel selectedOrg={selectedOrg} />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "3fr 2fr",
          gap: 24,
          alignItems: "stretch",
        }}
      >
        <ImpactTable data={data} onSelectOrg={setSelectedOrg} />
        <ImpactCharts data={data} />
      </div>
    </div>
  );
};

