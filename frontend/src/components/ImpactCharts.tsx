import React from "react";

type Props = {
  data: any[];
};

export const ImpactCharts: React.FC<Props> = ({ data }) => {
  const scores = data.map((d) => d.impact_score ?? 0);
  const anomalies = data.filter((d) => d.is_anomalous).length;

  return (
    <div
      style={{
        background: "#020617",
        borderRadius: 16,
        padding: 16,
        border: "1px solid #1f2937",
        minHeight: 260,
      }}
    >
      <h2 style={{ fontSize: 16, marginBottom: 12 }}>Impact distribution</h2>
      {scores.length === 0 ? (
        <p style={{ fontSize: 13, color: "#6b7280" }}>Upload data to see impact distribution.</p>
      ) : (
        <>
          <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 8 }}>
            Quick snapshot of impact scores and anomaly rate.
          </p>
          <div
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-end",
              height: 140,
              background: "radial-gradient(circle at top, rgba(56,189,248,0.2), transparent)",
              borderRadius: 12,
              padding: 12,
            }}
          >
            {scores.slice(0, 24).map((s, idx) => (
              <div
                key={idx}
                style={{
                  width: 6,
                  height: `${Math.max(10, (s / 100) * 120)}px`,
                  borderRadius: 999,
                  background: "linear-gradient(to top, #22c55e, #a3e635)",
                  opacity: 0.8,
                }}
              />
            ))}
          </div>
          <div style={{ marginTop: 12, display: "flex", gap: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>Anomalies</div>
              <div style={{ fontSize: 18, fontWeight: 600 }}>{anomalies}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>Anomaly rate</div>
              <div style={{ fontSize: 18, fontWeight: 600 }}>
                {data.length ? `${Math.round((anomalies / data.length) * 100)}%` : "0%"}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

