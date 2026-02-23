import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getIssuesByProjectId } from "./services/issueService";
import { getUserById, getIssuesByUserId } from "./services/userService"; // <-- add this
import "./Issue.css";

const COLUMNS = [
  { key: "TO_DO", title: "TO DO", bar: "#DA291C" },
  { key: "DEVELOPMENT", title: "DEVELOPMENT", bar: "#ED8B00" },
  { key: "TESTING", title: "TESTING", bar: "#00A9E0" },
  { key: "COMPLETED", title: "COMPLETED", bar: "#43B02A" },
];

const norm = (v) =>
  String(v ?? "")
    .trim()
    .toLowerCase();

function Issue({
  projectId,
  assigneeFilter,
  priorityFilter,
  role,
  userId,
  searchQuery,
}) {
  const [issues, setIssues] = useState([]);
  const [userById, setUserById] = useState({}); // { [id]: user }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const isAssignee = String(role ?? "").toLowerCase() === "assignee";
  useEffect(() => {
    // Assignee: show all issues assigned to logged-in user
    if (isAssignee) {
      if (!userId) {
        setIssues([]);
        setUserById({});
        setError("User not logged in");
        return;
      }

      (async () => {
        try {
          setLoading(true);
          setError("");
          const data = await getIssuesByUserId(userId);
          const list = Array.isArray(data) ? data : (data?.data ?? []);
          setIssues(list);
        } catch (e) {
          console.error(e);
          setIssues([]);
          setError("No Issues found");
        } finally {
          setLoading(false);
        }
      })();

      return;
    }

    // Non-assignee: keep current behavior (by projectId)
    if (!projectId) {
      setIssues([]);
      setUserById({});
      setError("");
      return;
    }

    (async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getIssuesByProjectId(projectId);
        const list = Array.isArray(data) ? data : (data?.data ?? []);
        setIssues(list);
      } catch (e) {
        console.error(e);
        setIssues([]);
        setError("No Issues found");
      } finally {
        setLoading(false);
      }
    })();
  }, [projectId, userId, isAssignee]);

  // Hydrate assignees (name/profile) if issues only have assigneeId
  useEffect(() => {
    if (!issues.length) return;

    const ids = Array.from(
      new Set(
        issues
          .map((it) => it.assigneeId ?? it.assignee?.id ?? it.assignee) 
          .filter(Boolean)
          .map(String),
      ),
    );

    const missing = ids.filter((id) => !userById[id]);
    if (!missing.length) return;

    (async () => {
      const results = await Promise.allSettled(
        missing.map((id) => getUserById(id)),
      );
      setUserById((prev) => {
        const next = { ...prev };
        results.forEach((r, idx) => {
          if (r.status === "fulfilled" && r.value) next[missing[idx]] = r.value;
        });
        return next;
      });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issues]);

  const filtered = useMemo(() => {
    const selectedAssigneeId = norm(assigneeFilter); // assigneeId from dropdown
    const p = norm(priorityFilter);
    const q = norm(searchQuery);

    return (issues || []).filter((it) => {
      const assigneeId = norm(
        it.assigneeId ?? it.assignee?.id ?? it.assignee_id ?? it.assignee ?? "",
      );
      const priority = norm(it.priority ?? it.issuePriority ?? "");
      const summary = norm(it.summary ?? it.title ?? ""); 
      const description = norm(it.description ?? it.issueDescription ?? "");

      const assigneeOk =
        !selectedAssigneeId || assigneeId === selectedAssigneeId;
      const priorityOk = !p || p === "all" || priority === p;
      const searchOk = !q || summary.includes(q) || description.includes(q);

      return assigneeOk && priorityOk && searchOk;
    });
  }, [issues, assigneeFilter, priorityFilter, searchQuery]);

  const grouped = useMemo(() => {
    const map = Object.fromEntries(COLUMNS.map((c) => [c.key, []]));
    for (const it of filtered) {
      const status = String(
        it.status ?? it.issueStatus ?? "TO_DO",
      ).toUpperCase();
      (map[status] ?? map.TO_DO).push(it);
    }
    return map;
  }, [filtered]);
  //add assigneeIssue component to view issues

  if (loading) return <div>Loading issues…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="issueBoard">
      {COLUMNS.map((col) => (
        <div className="issueCol" key={col.key}>
          <div className="issueColHeader" style={{ borderTopColor: col.bar }}>
            <div className="issueColTitle">{col.title}</div>
            <div className="issueColCount">{grouped[col.key]?.length ?? 0}</div>
          </div>

          <div className="issueColBody">
            {(grouped[col.key] || []).map((it) => {
              const assigneeId = String(
                it.assigneeId ?? it.assignee?.id ?? it.assignee ?? "",
              );
              const u = userById[assigneeId];
              const name =
                it.assigneeName ?? it.assignee?.name ?? u?.name ?? "—";
              const profileSrc = u?.profile || it.profile || "";
              const issueId = it.issueId ?? it.id ?? it.issue_id;
              const path = isAssignee
                ? `/dashboard/assignee/issues/${issueId}`
                : `/dashboard/issues/${issueId}`;
              return (
                <div
                  className="issueCard"
                  key={issueId}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(path, { state: { issue: it } })}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    navigate(path, { state: { issue: it } })
                  }
                >
                  <div className="issueCardTop">
                    <div className="issueId">
                      #{it.id ?? it.issueId ?? it.issue_id}
                    </div>
                    <div className="issueDate">{it.createdOn ?? ""}</div>
                  </div>

                  <div className="issueTitle">
                    {it.title ?? it.summary ?? "Untitled"}
                  </div>
                  <div className="issueDesc">
                    {it.description ?? it.issueDescription ?? ""}
                  </div>

                  <div className="issueCardBottom">
                    <div className="issueAssignee">
                      {profileSrc ? (
                        <img
                          className="issueAvatar"
                          src={profileSrc}
                          alt={name}
                        />
                      ) : null}
                      <span>{name}</span>
                    </div>

                    <span
                      className={`issuePill pri-${norm(it.priority ?? it.issuePriority ?? "")}`}
                    >
                      {it.priority ?? it.issuePriority ?? "—"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Issue;
