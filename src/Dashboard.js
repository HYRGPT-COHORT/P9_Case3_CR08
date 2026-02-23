import React, { useContext, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import "./Dashboard.css";

import Sidebar from "./components/common/sidebar";
import Header from "./components/common/Header";
import { AuthContext } from "./context/AuthContext";

import { getIssuesByProjectId } from "./services/issueService";
import { getUserById } from "./services/userService";

import useDashboardStats from "./hooks/useDashboardStats";

import Issue from "./issue";

function Dashboard() {
  const { user } = useContext(AuthContext);
  const roleNorm = String(user?.role ?? "").toLowerCase();
  const isOwner = roleNorm === "owner";

  const navigate = useNavigate();
  const location = useLocation();

  const ownerId = user?.id ?? user?.user_id;

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [assigneeOptions, setAssigneeOptions] = useState([]);
  const { stats, loading, refreshStats } = useDashboardStats(ownerId);
  const [searchQuery, setSearchQuery] = useState("");
  // ...existing code...

  useEffect(() => {
    if (!selectedProjectId || !ownerId) {
      setAssigneeOptions([]);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const data = await getIssuesByProjectId(selectedProjectId);
        const list = Array.isArray(data) ? data : (data?.data ?? []);

        const owned = list.filter((it) => {
          const oid =
            it.ownerId ??
            it.issueOwnerId ??
            it.createdById ??
            it.createdBy ??
            it.owner_id ??
            it.created_by;

          if (!oid) return true;
          return String(oid) === String(ownerId);
        });

        const ids = Array.from(
          new Set(
            owned
              .map(
                (it) =>
                  it.assigneeId ??
                  it.assignee?.id ??
                  it.assignee_id ??
                  it.assignee,
              )
              .filter(Boolean)
              .map(String),
          ),
        );

        const results = await Promise.allSettled(
          ids.map((id) => getUserById(id)),
        );

        const options = ids
          .map((id, idx) => {
            const r = results[idx];
            const u = r.status === "fulfilled" ? r.value : null;
            return { id, name: u?.name ?? id, profile: u?.profile ?? "" };
          })
          .sort((a, b) => String(a.name).localeCompare(String(b.name)));

        if (!cancelled) setAssigneeOptions(options);
      } catch (e) {
        console.error(e);
        if (!cancelled) setAssigneeOptions([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedProjectId, ownerId]);

  const isViewRoute =
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/dashboard/view");

  const isAssigneeIssueRoute = location.pathname.startsWith(
    "/dashboard/assignee/issues/",
  );
  const isOwnerIssueRoute = location.pathname.startsWith("/dashboard/issues/");
  const isAnyIssueRoute = isAssigneeIssueRoute || isOwnerIssueRoute;
  const showNoProjects =
    isOwner && isViewRoute && !loading && stats.projectsCreated === 0;

  return (
    <div
      className={[
        "dashboardGrid",
        !isOwner ? "isAssignee" : "",
        isOwner && isAnyIssueRoute ? "isIssueRoute" : "",
      ].join(" ")}
    >
      <div className="dashboardSidebar">
        <Sidebar stats={stats} />
      </div>

      <div className="dashboardTop dashboardSectionn">
        <Header onSearch={setSearchQuery} />
      </div>

      {isOwner && !isAnyIssueRoute && (
        <div className="dashboardThird dashboardSection">
          {showNoProjects ? (
            <div className="emptyState">
              <h5 className="mb-2">No Projects Found</h5>
              <div className="text-muted mb-3">
                Create a project to start tracking issues.
              </div>
              <button
                className="btn btn-primary"
                onClick={() => navigate("/dashboard/createProject")}
              >
                Create a project
              </button>
            </div>
          ) : (
            <Outlet
              context={{
                selectedProjectId,
                setSelectedProjectId,
                assigneeFilter,
                setAssigneeFilter,
                priorityFilter,
                setPriorityFilter,
                assigneeOptions,
                refreshStats
              }}
            />
          )}
        </div>
      )}

      <div className="dashboardFourth dashboardSection">
        {isAnyIssueRoute ? (
          <Outlet />
        ) : (
          <Issue
            projectId={selectedProjectId}
            assigneeFilter={assigneeFilter}
            priorityFilter={priorityFilter}
            role={roleNorm}
            userId={ownerId}
            searchQuery={searchQuery}
          />
        )}
      </div>
    </div>
  );
}

export default Dashboard;
