import React, { useContext, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { getProjectsByUserId } from "../../services/projectService";

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function ProjectDashboard() {
  const { user } = useContext(AuthContext);

  const {
    selectedProjectId,
    setSelectedProjectId,
    assigneeFilter,
    setAssigneeFilter,
    priorityFilter,
    setPriorityFilter,
    assigneeOptions, 
  } = useOutletContext();

  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const ownerId = user?.id ?? user?.user_id;
    if (!ownerId) return;

    (async () => {
      try {
        setError("");
        const res = await getProjectsByUserId(ownerId);
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        setProjects(list);

        const firstId = list?.[0]?.projectId ?? list?.[0]?.id ?? list?.[0]?.project_id ?? "";
        setSelectedProjectId((prev) => prev || String(firstId || ""));
      } catch (e) {
        console.error(e);
        setProjects([]);
        setSelectedProjectId("");
        setError("Failed to load projects.");
      }
    })();
  }, [user, setSelectedProjectId]);

  const selectedProject = useMemo(() => {
    return projects.find((p) => String(p.projectId ?? p.id ?? p.project_id) === String(selectedProjectId));
  }, [projects, selectedProjectId]);

  const ownerName = selectedProject?.ownerName || selectedProject?.projectOwnerName || user?.name || "—";
  const start = selectedProject?.startDate || selectedProject?.start_date;
  const end = selectedProject?.endDate || selectedProject?.end_date;

  return (
    <div className="container-fluid p-0">
      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="mb-3">PROJECT DASHBOARD</h5>

          {error ? <div className="alert alert-danger">{error}</div> : null}

          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-6">
              <label className="form-label">Project Name</label>
              <select
                className="form-select"
                value={selectedProjectId}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
                  setAssigneeFilter(""); 
                  setPriorityFilter("All");
                }}
                disabled={!projects.length}
              >
                {!projects.length ? (
                  <option value="">No projects</option>
                ) : (
                  projects.map((p) => {
                    const pid = p.projectId ?? p.id ?? p.project_id;
                    return (
                      <option key={pid} value={String(pid)}>
                        {p.projectName ?? p.name ?? "Unnamed project"}
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            <div className="col-12 col-md-6 text-md-end">
              <div className="form-label mb-1">Project Owner Name:</div>
              <div className="fw-semibold text-uppercase">{ownerName}</div>
            </div>
          </div>

          <div className="row g-3 mt-1">
            <div className="col-12">
              <div className="text-muted">
                Start Date: {formatDate(start)} | End Date: {formatDate(end)}
              </div>
            </div>
          </div>

          <div className="row g-3 mt-2">
            <div className="col-12 col-md-6">
              <label className="form-label">Filter by Assignee</label>
              <select
                className="form-select"
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)} // <-- stores assigneeId
                disabled={!selectedProjectId}
              >
                <option value="">All</option>
                {(assigneeOptions || []).map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label">Filter by Priority</label>
              <select className="form-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                <option>All</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectDashboard;