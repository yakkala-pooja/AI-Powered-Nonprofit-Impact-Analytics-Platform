import React from "react";

type Props = {
  selectedOrg: any | null;
};

export const ExplainabilityPanel: React.FC<Props> = ({ selectedOrg }) => {
  return (
    <div
      style={{
        background: "#020617",
        borderRadius: 16,
        padding: 16,
        border: "1px solid #1f2937",
        minHeight: 160,
      }}
    >
      <h2 style={{ fontSize: 16, marginBottom: 8 }}>Explainability</h2>
      {!selectedOrg ? (
        <p style={{ fontSize: 13, color: "#6b7280" }}>
          Select a row to see why an organization is flagged or how its impact score is constructed.
        </p>
      ) : (
        <>
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontSize: 12, color: "#6b7280" }}>Organization</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>
              {selectedOrg.name || selectedOrg.org_id || "Unknown"}
            </div>
          </div>
          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: "rgba(15,23,42,0.8)",
              border: "1px solid #111827",
              fontSize: 13,
              color: "#d1d5db",
              whiteSpace: "pre-wrap",
            }}
          >
            {selectedOrg.explanation || "No explanation available for this record."}
          </div>
        </>
      )}
    </div>
  );
};

