import React from "react";

type Props = {
  data: any[];
  onSelectOrg: (row: any | null) => void;
};

export const ImpactTable: React.FC<Props> = ({ data, onSelectOrg }) => {
  return (
    <div
      style={{
        background: "#020617",
        borderRadius: 16,
        padding: 16,
        border: "1px solid #1f2937",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <h2 style={{ fontSize: 16 }}>Organizations</h2>
        <span style={{ fontSize: 12, color: "#6b7280" }}>
          {data.length ? `${data.length} records` : "Upload data to get started"}
        </span>
      </div>
      <div style={{ maxHeight: 360, overflowY: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "#9ca3af" }}>
              <th style={{ padding: "8px 4px" }}>Org</th>
              <th style={{ padding: "8px 4px" }}>Impact score</th>
              <th style={{ padding: "8px 4px" }}>Impact / revenue</th>
              <th style={{ padding: "8px 4px" }}>Anomaly</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr
                key={idx}
                onClick={() => onSelectOrg(row)}
                style={{
                  cursor: "pointer",
                  background: idx % 2 === 0 ? "#020617" : "#020617",
                  borderTop: "1px solid #111827",
                }}
              >
                <td style={{ padding: "8px 4px" }}>{row.name || row.org_id || "-"}</td>
                <td style={{ padding: "8px 4px" }}>{row.impact_score?.toFixed?.(1) ?? "-"}</td>
                <td style={{ padding: "8px 4px" }}>
                  {row.impact_to_revenue_ratio != null ? row.impact_to_revenue_ratio.toFixed?.(3) : "-"}
                </td>
                <td style={{ padding: "8px 4px" }}>
                  {row.is_anomalous ? (
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 999,
                        background: "rgba(248, 113, 113, 0.15)",
                        color: "#fecaca",
                        fontSize: 11,
                      }}
                    >
                      Flagged
                    </span>
                  ) : (
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 999,
                        background: "rgba(34, 197, 94, 0.15)",
                        color: "#bbf7d0",
                        fontSize: 11,
                      }}
                    >
                      Normal
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

