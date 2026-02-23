import { useState, useCallback, useEffect } from "react";
import { getProjectsByUserId } from "../services/projectService";
import { getIssuesByOwnerId, getIssuesByAssigneeId } from "../services/issueService";

export default function useDashboardStats(ownerId) {
  const [stats, setStats] = useState({
    projectsCreated: 0,
    issuesCreated: 0,
    issuesAssigned: 0,
  });
  const [loading, setLoading] = useState(true);

  const refreshStats = useCallback(async () => {
    if (!ownerId) return;
    setLoading(true);
    const results = await Promise.allSettled([
      getProjectsByUserId(ownerId),
      getIssuesByOwnerId(ownerId),
      getIssuesByAssigneeId(ownerId),
    ]);
    const [pRes, iRes, aRes] = results;
    const projects = pRes.status === "fulfilled" ? pRes.value : [];
    const issues = iRes.status === "fulfilled" ? iRes.value : [];
    const assigned = aRes.status === "fulfilled" ? aRes.value : [];
    setStats({
      projectsCreated: Array.isArray(projects) ? projects.length : 0,
      issuesCreated: Array.isArray(issues) ? issues.length : 0,
      issuesAssigned: Array.isArray(assigned) ? assigned.length : 0,
    });
    setLoading(false);
  }, [ownerId]);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  return { stats, loading, refreshStats };
}
