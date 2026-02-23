import React, { useContext, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { createProject } from "../../services/projectService";
import { AuthContext } from "../../context/AuthContext";

function CreateProject() {
  const { user } = useContext(AuthContext);
  const { refreshStats } = useOutletContext() || {};
  const fixedOwnerId = useMemo(() => {
    const id = user?.id ?? user?.user_id;
    return id != null && id !== "" ? Number(id) : null;
  }, [user]);

  const [projectName, setProjectName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [msg, setMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!fixedOwnerId) {
      setMsg("User not loaded. Please re-login.");
      return;
    }

    const payload = {
      projectName,
      ownerId: fixedOwnerId, 
      startDate,
      endDate,
    };

    try {
      setSubmitting(true);
      await createProject(payload);
      await refreshStats?.();
      setMsg("Project created");
      setProjectName("");
      setStartDate("");
      setEndDate("");
    } catch (err) {
      const data = err?.response?.data;
      const fieldMsg = data?.errors?.projectName;
      setMsg(fieldMsg || data?.message || "Create failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="card shadow-sm" style={{ maxWidth: 1000 }}>
        <div className="card-body">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h5 className="card-title mb-0">Create Project</h5>
            <span className="badge text-bg-light border">Owner</span>
          </div>

          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12">
              <label className="form-label">Project Name</label>
              <input
                className="form-control"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Enter Project Name(must be 3 characters)"
                required
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label">Project Owner Id</label>
              <input
                className="form-control"
                type="number"
                value={fixedOwnerId ?? ""}
                disabled
                readOnly
              />
              <div className="form-text">Auto-filled from your login.</div>
            </div>

            <div className="col-12 col-md-6" />

            <div className="col-12 col-md-6">
              <label className="form-label">Start Date</label>
              <input
                className="form-control"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label">End Date</label>
              <input
                className="form-control"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>

            <div className="col-12 d-flex gap-2">
              <button
                className="btn btn-success"
                type="submit"
                disabled={submitting || !fixedOwnerId}
              >
                {submitting ? "Creating..." : "Create"}
              </button>

              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => {
                  setMsg("");
                  setProjectName("");
                  setStartDate("");
                  setEndDate("");
                }}
                disabled={submitting}
              >
                Clear
              </button>
            </div>

            {msg ? (
              <div className="col-12">
                <div
                  className={`alert ${
                    msg === "Project created" ? "alert-success" : "alert-danger"
                  } mb-0`}
                  role="alert"
                >
                  {msg}
                </div>
              </div>
            ) : null}
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateProject;
