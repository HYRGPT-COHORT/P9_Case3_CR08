import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getIssueById, updateIssueStatus } from "../../services/issueService"; 

const STATUS_OPTIONS = ["TODO", "DEVELOPMENT", "TESTING", "COMPLETED"];

export default function AssigneeIssueDetails() {
  const { issueId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(state?.issue ?? null);
  const [status, setStatus] = useState(state?.issue?.status ?? "TODO");
  const [loading, setLoading] = useState(!state?.issue);
  const [error, setError] = useState("");

  useEffect(() => {
    if (issue) return;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getIssueById(issueId);
        setIssue(data);
        setStatus(data.status ?? "TODO");
      } catch (e) {
        setError("Failed to load issue");
      } finally {
        setLoading(false);
      }
    })();
  }, [issue, issueId]);

  const payload = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return {
      status,
      lastUpdated: today,
    };
  }, [status]);

  const onSave = async () => {
    try {
      setLoading(true);
      setError("");
      console.log("Updating issue with payload:", payload);
      await updateIssueStatus(issueId, payload);
      navigate(-1); 
    } catch (e) {
      setError("Update failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!issue) return <div className="alert alert-danger">Issue not found</div>;

  return (
    <div style={{ background: "#fff", padding: 16 }}>
      <h2 style={{ margin: 0, fontWeight: 900, color: "#ED8B00" }}>
        {issue.summary ?? issue.title ?? `Issue #${issueId}`}
      </h2>

      <div style={{ marginTop: 12, display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700 }}>Description :</div>
          <div>{issue.description ?? ""}</div>
        </div>

        <div style={{ width: 220 }}>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ width: "100%", padding: 8 }}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <hr />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div><b>Type:</b> {issue.type ?? "—"}</div>
        <div><b>Sprint:</b> {issue.sprint ?? "—"}</div>
        <div><b>Tags:</b> {issue.tag ?? "—"}</div>
        <div><b>Priority:</b> {issue.priority ?? "—"}</div>
        <div><b>Story Points:</b> {issue.storyPoint ?? "—"}</div>
      </div>

      <div style={{ marginTop: 18, display: "flex", justifyContent: "center" }}>
        <button
          onClick={onSave}
          style={{ background: "#ED8B00", border: 0, padding: "8px 14px", borderRadius: 6 }}
          disabled={loading}
        >
          Save Updates
        </button>
      </div>
    </div>
  );
}