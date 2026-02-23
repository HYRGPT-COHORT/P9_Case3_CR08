import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getIssueById } from "./services/issueService"; // adjust path
import { getUserById } from "./services/userService"; // adjust path
import "./IssueDetails.css";

const pad2 = (n) => String(n).padStart(2, "0");
const norm = (v) =>
  String(v ?? "")
    .trim()
    .toLowerCase();

const formatDateOnly = (v) => {
  if (!v) return "—";
  if (typeof v === "string") return v.split("T")[0]; // "2026-02-20" or "2026-02-20T..."
  if (Array.isArray(v) && v.length >= 3)
    return `${v[0]}-${pad2(v[1])}-${pad2(v[2])}`; // [y,m,d]
  if (typeof v === "number") {
    const s = String(v).padStart(8, "0"); // 20260220
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }
  return String(v);
};

export default function IssueDetails() {
  const { issueId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(location.state?.issue ?? null);
  const [assignee, setAssignee] = useState(null);
  const [loading, setLoading] = useState(!location.state?.issue);
  const [error, setError] = useState("");

  useEffect(() => {
    if (issue) return;
    (async () => {
      try {
        setLoading(true);
        const res = await getIssueById(issueId);
        setIssue(res?.data ?? res);
      } catch (e) {
        setError("Issue not found");
      } finally {
        setLoading(false);
      }
    })();
  }, [issue, issueId]);

  useEffect(() => {
    const assigneeId = issue?.assigneeId ?? issue?.assignee?.id;
    if (!assigneeId) return;
    (async () => {
      try {
        const res = await getUserById(assigneeId);
        setAssignee(res?.data ?? res);
      } catch {
        setAssignee(null);
      }
    })();
  }, [issue]);

  const priClass = useMemo(() => `pill pri-${norm(issue?.priority)}`, [issue]);

  if (loading) return <div>Loading issue…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!issue) return null;

  return (
    <div className="issueDetails">
      <div className="topBar">
        <h2 className="title">{issue.summary ?? "Untitled"}</h2>
        <button className="editBtn" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      <div className="descRow">
        <div className="descBlock">
          <div className="label">Description :</div>
          <div className="desc">{issue.description ?? "—"}</div>
        </div>

        <div className="descActions">
          <button
            className="editIssueBtn"
            type="button"
            onClick={() =>
              navigate(`/dashboard/issues/${issueId}/edit`, {
                state: { issue },
              })
            }
          >
            Edit Issue
          </button>
        </div>
      </div>

      <div className="grid">
        <div className="left">
          <div className="sectionTitle">Details</div>

          <div className="row">
            <div>
              <b>Type:</b> {issue.type ?? "—"}
            </div>
            <div>
              <b>Sprint:</b> {issue.sprint ?? "—"}
            </div>
          </div>

          <div className="row">
            <div>
              <b>Tags:</b> <span className="tag">{issue.tag ?? "—"}</span>
            </div>
            <div>
              <b>Priority:</b> {issue.priority ?? "—"}
            </div>
          </div>

          <div className="row">
            <div>
              <b>Story Points:</b> {issue.storyPoint ?? "—"}
            </div>
          </div>
        </div>

        <div className="rightCard">
          <div className="meta">
            <b>Status:</b> <span className="status">{issue.status ?? "—"}</span>
          </div>
          <div className="meta">
            <b>Assignee:</b>{" "}
            <span className="assignee">{assignee?.name ?? "—"}</span>
          </div>
          <div className="meta">
            <b>Created On:</b> {formatDateOnly(issue.createdOn)}
          </div>
          <div className="meta">
            <b>Last Updated:</b> {formatDateOnly(issue.lastUpdated)}
          </div>

          <div className="priWrap">
            <span className={priClass}>{issue.priority ?? "—"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
