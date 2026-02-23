import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

function Sidebar({ stats }) {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const role = user.role; // "owner" | "assignee"
  const profileUrl = user.profile || "https://via.placeholder.com/96?text=User"; 

  const safeStats = {
    projectsCreated: stats?.projectsCreated ?? user.projectsCreated ?? 0,
    issuesCreated: stats?.issuesCreated ?? user.issuesCreated ?? 0,
    issuesAssigned: stats?.issuesAssigned ?? user.issuesAssigned ?? 0,
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside
      className="dashboardSection d-flex flex-column h-100"
      style={{ minHeight: "calc(100vh - 32px)" }}
    >
      {/* User block */}
      <div className="d-flex align-items-center gap-3 mb-3">
        <img
          src={profileUrl}
          alt="Profile"
          width={56}
          height={56}
          className="rounded-circle border"
          style={{ objectFit: "cover" }}
          onError={(e) => {
            e.currentTarget.src = "https://via.placeholder.com/96?text=User";
          }}
        />
        <div className="min-w-0">
          <div className="fw-semibold text-truncate">{user.name || "User"}</div>
          <div className="text-muted small text-truncate">{user.email}</div>
          <span className="badge text-bg-light border mt-1">{role}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-3">
        <div className="small text-muted mb-2">Overview</div>

        {role === "owner" ? (
          <div className="list-group">
            <div className="list-group-item d-flex justify-content-between">
              <span>Projects created</span>
              <span className="fw-semibold">{safeStats.projectsCreated}</span>
            </div>
            <div className="list-group-item d-flex justify-content-between">
              <span>Issues created</span>
              <span className="fw-semibold">{safeStats.issuesCreated}</span>
            </div>
          </div>
        ) : (
          <div className="list-group">
            <div className="list-group-item d-flex justify-content-between">
              <span>Issues assigned</span>
              <span className="fw-semibold">{safeStats.issuesAssigned}</span>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      {role === "owner" ? (
        <div className="d-grid gap-2">
          <button
            className="btn btn-outline-primary"
            onClick={() => navigate("/dashboard/view")}
            type="button"
          >
            Project dashboard
          </button>
          <button
            className="btn btn-outline-success"
            onClick={() => navigate("/dashboard/createProject")}
            type="button"
          >
            Create project
          </button>
          <button
            className="btn btn-outline-secondary"
            onClick={() => navigate("/dashboard/createIssue")}
            type="button"
          >
            Create issue
          </button>
        </div>
      ) : null}

      {/* Logout at bottom */}
      <div className="mt-3 pt-3">
        <button
          className="btn btn-danger w-100"
          onClick={handleLogout}
          type="button"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
