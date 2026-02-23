import axios from "axios";

const API_BASE_URL = "http://localhost:9002/issues";

// 1) POST /issues/add
export const createIssue = async (issue) => {
  const res = await axios.post(`${API_BASE_URL}/add`, issue);
  return res.data;
};

// 2) GET /issues/all
export const getAllIssues = async () => {
  const res = await axios.get(`${API_BASE_URL}/all`);
  return res.data;
};

// 3) PUT /issues/{issueId}
export const updateIssueById = async (issueId, updateDto) => {
  const res = await axios.put(`${API_BASE_URL}/${issueId}`, updateDto);
  return res.data; // backend returns "updated successfully"
};

// 3b) PATCH /issues/{issueId}/status  (STATUS-only update - for assignee)
export const updateIssueStatus = async (issueId, dto) => {
  const res = await axios.patch(`${API_BASE_URL}/${issueId}/status`, dto);
  return res.data;
};

// 4) GET /issues/{issueId}
export const getIssueById = async (issueId) => {
  const res = await axios.get(`${API_BASE_URL}/${issueId}`);
  return res.data;
};

// 5) GET /issues/project/{projectId}
export const getIssuesByProjectId = async (projectId) => {
  const res = await axios.get(`${API_BASE_URL}/project/${projectId}`);
  return res.data;
};

// 6) GET /issues/owner/{ownerId}
export const getIssuesByOwnerId = async (ownerId) => {
  const res = await axios.get(`${API_BASE_URL}/owner/${ownerId}`);
  return res.data;
};

// 7) GET /issues/assignee/{assigneeId}
export const getIssuesByAssigneeId = async (assigneeId) => {
  const res = await axios.get(`${API_BASE_URL}/assignee/${assigneeId}`);
  return res.data;
};