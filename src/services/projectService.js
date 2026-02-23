import axios from "axios";

const API_BASE_URL = "http://localhost:9002/projects";

// 1) POST /projects/add
export const createProject = async (project) => {
  const res = await axios.post(`${API_BASE_URL}/add`, project);
  return res.data;
};

// 2) GET /projects/all
export const getAllProjects = async () => {
  const res = await axios.get(`${API_BASE_URL}/all`);
  return res.data;
};

// 3) GET /projects/{projectId}
export const getProjectById = async (projectId) => {
  const res = await axios.get(`${API_BASE_URL}/${projectId}`);
  return res.data;
};

// 4) PUT /projects/{projectId}
export const updateProjectById = async (projectId, updateDto) => {
  const res = await axios.put(`${API_BASE_URL}/${projectId}`, updateDto);
  return res.data;
};

// 5) DELETE /projects/{projectId}
export const deleteProjectById = async (projectId) => {
  const res = await axios.delete(`${API_BASE_URL}/${projectId}`);
  return res.data;
};

// 6) GET /projects/{projectId}/issues
export const getIssuesByProjectId = async (projectId) => {
  const res = await axios.get(`${API_BASE_URL}/${projectId}/issues`);
  return res.data;
};

// 7) GET /projects/projectName/{projectName}/issues
export const getIssuesByProjectName = async (projectName) => {
  const res = await axios.get(
    `${API_BASE_URL}/projectName/${encodeURIComponent(projectName)}/issues`
  );
  return res.data;
};

// 8) GET /projects/owner/{ownerId}
export const getProjectsByUserId = async (user_id) => {
  const res = await axios.get(`${API_BASE_URL}/owner/${user_id}`);
  return res.data;
};