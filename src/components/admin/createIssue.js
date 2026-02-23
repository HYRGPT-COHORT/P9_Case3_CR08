import React, { useContext, useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { createIssue } from "../../services/issueService"; // adjust path if needed
import { getProjectsByUserId } from "../../services/projectService";
import { getAllUsers } from "../../services/userService";
import { AuthContext } from "../../context/AuthContext";

function CreateIssue() {
  const { user } = useContext(AuthContext);
  const userId = user?.id ?? user?.user_id;
  const today = new Date().toISOString().split("T")[0];
  const [projectOptions, setProjectOptions] = useState([]); // [{id,name}]
  const [assigneeOptions, setAssigneeOptions] = useState([]); // [{id,name}]
  const { refreshStats } = useOutletContext() || {};
  const [form, setForm] = useState({
    summary: "",
    type: "",
    projectId: "",
    priority: "",
    description: "",
    assigneeId: "",
    tag: "",
    sprint: "",
    storyPoint: "",
    status: "",
    createdBy: userId ?? "", // optional (if your Issue entity needs it)
  });

  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" }); // type: success | danger

  useEffect(() => {
    if (!userId) return;

    (async () => {
      try {
        // Projects created by logged-in user (owner)
        const projects = await getProjectsByUserId(userId);
        const pList = Array.isArray(projects)
          ? projects
          : (projects?.data ?? []);

        setProjectOptions(
          pList.map((p) => ({
            id: p.projectId ?? p.id ?? p.project_id,
            name:
              p.projectName ??
              p.name ??
              p.project_name ??
              String(p.projectId ?? p.id ?? ""),
          })),
        );

        // Only assignees
        const users = await getAllUsers();
        const uList = Array.isArray(users) ? users : (users?.data ?? []);

        const assignees = uList.filter(
          (u) => String(u.role ?? "").toLowerCase() === "assignee",
        );

        setAssigneeOptions(
          assignees.map((u) => ({
            id: u.id ?? u.userId ?? u.user_id,
            name:
              u.name ??
              u.fullName ??
              u.username ??
              String(u.id ?? u.user_id ?? ""),
          })),
        );
      } catch (e) {
        console.error(e);
        setProjectOptions([]);
        setAssigneeOptions([]);
      }
    })();
  }, [userId]);

  if (!userId) {
    return <div className="alert alert-danger">User not logged in</div>;
  }

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const reset = () => {
    setMsg({ type: "", text: "" });
    setForm((p) => ({
      ...p,
      summary: "",
      type: "",
      projectId: "",
      priority: "",
      description: "",
      assigneeId: "",
      tag: "",
      sprint: "",
      storyPoint: "",
      status: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    const payload = {
      summary: form.summary,
      type: form.type,
      projectId: Number(form.projectId),
      priority: form.priority,
      description: form.description,
      assigneeId: Number(form.assigneeId),
      tag: form.tag,
      sprint: form.sprint,
      storyPoint: form.storyPoint,
      status: form.status,
      createdBy: Number(userId),
      createdOn: today,
      lastUpdated: today,
    };
    console.log(payload);
    try {
      setSubmitting(true);
      await createIssue(payload);
      await refreshStats?.();
      setMsg({ type: "success", text: "Issue created" });
      reset();
    } catch (err) {
      setMsg({
        type: "danger",
        text: err?.response?.data?.message || "Create failed",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const TYPE_OPTIONS = ["BUG", "FEATURE", "TASK"];
  const PRIORITY_OPTIONS = ["HIGH", "MEDIUM", "LOW"];
  const STATUS_OPTIONS = ["TODO", "TESTING", "DEVELOPMENT", "COMPLETED"];

  return (
    <div className="container-fluid p-0">
      <div className="card shadow-sm" style={{ maxWidth: 980 }}>
        <div className="card-body">
          <h5 className="card-title mb-3">Create Issue</h5>

          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12 col-md-7">
              <label className="form-label">Summary</label>
              <input
                className="form-control"
                name="summary"
                value={form.summary}
                onChange={onChange}
                placeholder="Enter summary"
                required
              />
            </div>

            <div className="col-12 col-md-5">
              <label className="form-label">Type</label>
              <select
                className="form-select"
                name="type"
                value={form.type}
                onChange={onChange}
                required
              >
                <option value="">Select type</option>
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-7">
              <label className="form-label">Project</label>
              <select
                className="form-select"
                name="projectId"
                value={form.projectId}
                onChange={onChange}
                required
              >
                <option value="">Select project</option>
                {projectOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-5">
              <label className="form-label">Priority</label>
              <select
                className="form-select"
                name="priority"
                value={form.priority}
                onChange={onChange}
                required
              >
                <option value="">Select priority</option>
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                name="description"
                value={form.description}
                onChange={onChange}
                placeholder="Enter description"
                rows={3}
                required
              />
            </div>

            <div className="col-12 col-md-5">
              <label className="form-label">Assignee</label>
              <select
                className="form-select"
                name="assigneeId"
                value={form.assigneeId}
                onChange={onChange}
                required
              >
                <option value="">Select assignee</option>
                {assigneeOptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-5">
              <label className="form-label">Tags</label>
              <input
                className="form-control"
                name="tag"
                value={form.tag}
                onChange={onChange}
                placeholder="e.g., Authentication, API, UI_UX"
              />
              
            </div>

            <div className="col-12 col-md-7">
              <label className="form-label">Sprint</label>
              <input
                className="form-control"
                name="sprint"
                value={form.sprint}
                onChange={onChange}
                placeholder="Enter sprint"
              />
            </div>

            <div className="col-12 col-md-5">
              <label className="form-label">Story Point</label>
              <input
                className="form-control"
                type="number"
                name="storyPoint"
                value={form.storyPoint}
                onChange={onChange}
                placeholder="Enter story points"
                min={0}
                required
              />
            </div>

            <div className="col-12 col-md-7">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                name="status"
                value={form.status}
                onChange={onChange}
                required
              >
                <option value="">Select status</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 d-flex justify-content-center gap-2 pt-2">
              <button
                className="btn btn-warning px-4"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Creating..." : "CREATE"}
              </button>
              <button
                className="btn btn-outline-warning px-4"
                type="button"
                onClick={reset}
                disabled={submitting}
              >
                RESET
              </button>
            </div>

            {msg.text ? (
              <div className="col-12">
                <div className={`alert alert-${msg.type} mb-0`} role="alert">
                  {msg.text}
                </div>
              </div>
            ) : null}
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateIssue;
