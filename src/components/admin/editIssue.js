import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getIssueById, updateIssueById } from "../../services/issueService";
import { getAllUsers } from "../../services/userService";
export default function EditIssue() {
  const { issueId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(state?.issue ?? null);
  const [loading, setLoading] = useState(!state?.issue);
  const [error, setError] = useState("");

  const [form, setForm] = useState(() => {
    const it = state?.issue ?? {};
    return {
      summary: it.summary ?? it.title ?? "",
      description: it.description ?? "",
      type: it.type ?? "TASK",
      sprint: it.sprint ?? "",
      tag: it.tag ?? "",
      priority: it.priority ?? "MEDIUM",
      storyPoint: it.storyPoint ?? "",
      status: it.status ?? "TO_DO",
      assigneeId: it.assigneeId ?? it.assignee?.id ?? "",
      lastUpdated: it.lastUpdated ?? it.last_updated ?? "", // display only
    };
  });
  const [assigneeOptions, setAssigneeOptions] = useState([]); // [{id,name}]

useEffect(() => {
  (async () => {
    try {
      const users = await getAllUsers();
      const list = Array.isArray(users) ? users : (users?.data ?? []);

      const assignees = list
        .filter((u) => String(u.role ?? "").toLowerCase() === "assignee")
        .map((u) => ({
          id: u.id ?? u.userId ?? u.user_id,
          name: u.name ?? u.fullName ?? u.username ?? String(u.id ?? u.user_id ?? ""),
        }))
        .filter((x) => x.id != null);

      setAssigneeOptions(assignees);
    } catch (e) {
      console.error(e);
      setAssigneeOptions([]);
    }
  })();
}, []);
  useEffect(() => {
    if (issue) return;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getIssueById(issueId);
        setIssue(data);
        setForm({
          summary: data.summary ?? data.title ?? "",
          description: data.description ?? "",
          type: data.type ?? "TASK",
          sprint: data.sprint ?? "",
          tag: data.tag ?? "",
          priority: data.priority ?? "MEDIUM",
          storyPoint: data.storyPoint ?? "",
          status: data.status ?? "TO_DO",
          assigneeId: data.assigneeId ?? data.assignee?.id ?? "",
          lastUpdated: data.lastUpdated ?? data.last_updated ?? "",
        });
      } catch (e) {
        setError("Failed to load issue");
      } finally {
        setLoading(false);
      }
    })();
  }, [issue, issueId]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const payload = useMemo(() => {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD (UTC)
    return {
      summary: form.summary,
      description: form.description,
      type: form.type,
      sprint: form.sprint,
      tag: form.tag,
      priority: form.priority,
      storyPoint: form.storyPoint === "" ? null : Number(form.storyPoint),
      status: form.status,
      assigneeId: form.assigneeId === "" ? null : form.assigneeId,

      // send date-only update
      lastUpdated: today,
      last_updated: today,
    };
  }, [form]);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      console.log(payload);
      await updateIssueById(issueId, payload);
      navigate(`/dashboard/issues/${issueId}`);
    } catch (e) {
      setError("Update failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div style={{ background: "#fff", padding: 16 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #eee",
          paddingBottom: 10,
        }}
      >
        <h2 style={{ margin: 0, fontWeight: 900, color: "#ED8B00" }}>
          Edit Issue #{issueId}
        </h2>
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            border: "1px solid #ddd",
            background: "#fff",
            padding: "6px 10px",
            borderRadius: 6,
          }}
        >
          Back
        </button>
      </div>

      <form onSubmit={onSubmit} style={{ marginTop: 16, maxWidth: 820 }}>
        <div style={{ display: "grid", gap: 12 }}>
          <label>
            <b>Summary</b>
            <input
              name="summary"
              value={form.summary}
              onChange={onChange}
              style={{ width: "100%", padding: 8, marginTop: 6 }}
            />
          </label>

          <label>
            <b>Description</b>
            <textarea
              name="description"
              value={form.description}
              onChange={onChange}
              rows={4}
              style={{ width: "100%", padding: 8, marginTop: 6 }}
            />
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label>
              <b>Type</b>
              <select
                name="type"
                value={form.type}
                onChange={onChange}
                style={{ width: "100%", padding: 8, marginTop: 6 }}
              >
                <option value="TASK">TASK</option>
                <option value="BUG">BUG</option>
                <option value="STORY">STORY</option>
              </select>
            </label>

            <label>
              <b>Status</b>
              <select
                name="status"
                value={form.status}
                onChange={onChange}
                style={{ width: "100%", padding: 8, marginTop: 6 }}
              >
                <option value="TODO">TODO</option>
                <option value="DEVELOPMENT">DEVELOPMENT</option>
                <option value="TESTING">TESTING</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <label>
              <b>Priority</b>
              <select
                name="priority"
                value={form.priority}
                onChange={onChange}
                style={{ width: "100%", padding: 8, marginTop: 6 }}
              >
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </label>

            <label>
              <b>Story Points</b>
              <input
                name="storyPoint"
                type="number"
                value={form.storyPoint}
                onChange={onChange}
                style={{ width: "100%", padding: 8, marginTop: 6 }}
              />
            </label>

            <label>
              <b>Assignee Id</b>
              <select
    name="assigneeId"
    value={form.assigneeId}
    onChange={onChange}
    required
    style={{ width: "100%", padding: 8, marginTop: 6 }}
  >
    <option value="">Select assignee</option>
    {assigneeOptions.map((a) => (
      <option key={a.id} value={a.id}>
        {a.name}
      </option>
    ))}
  </select>
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label>
              <b>Sprint</b>
              <input
                name="sprint"
                value={form.sprint}
                onChange={onChange}
                style={{ width: "100%", padding: 8, marginTop: 6 }}
              />
            </label>

            <label>
              <b>Tag</b>
              <input
                name="tag"
                value={form.tag}
                onChange={onChange}
                style={{ width: "100%", padding: 8, marginTop: 6 }}
              />
            </label>
          </div>

          <label>
            <b>Current Last Updated</b>
            <input
              value={(form.lastUpdated || "").toString().split("T")[0]}
              readOnly
              style={{ width: "100%", padding: 8, marginTop: 6, background: "#f5f6f7" }}
            />
            <div style={{ fontSize: 12, color: "#63666a", marginTop: 4 }}>
              Will be set to today on Save.
            </div>
          </label>

          <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
            <button
              type="submit"
              style={{ background: "#111827", color: "#fff", border: 0, padding: "8px 12px", borderRadius: 6 }}
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #ddd", background: "#fff" }}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}