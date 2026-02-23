import axios from "axios";
 
const API_BASE_URL = "http://localhost:9002/users";

export const registerNewUser = async (user) => {
  return axios.post(`${API_BASE_URL}/register`, user); // JSON
};

export const loginUser = async (email,password,role)=>{
    try{
        const response = await axios.post(`${API_BASE_URL}/validate`,{email,password,role});
        console.log(response);
        return response;
    }catch(error){
        throw error;
    }
}

export const getUserById = async (userId) => {
  const res = await axios.get(`${API_BASE_URL}/${userId}`);
  return res.data;
};

export const getAllUsers = async () => {
  const res = await axios.get(`${API_BASE_URL}/all`);
  return res.data;
};
export const getAssigneeUsers = async () => {
  const data = await getAllUsers();
  const list = Array.isArray(data) ? data : (data?.data ?? []);
  return list.filter((u) => String(u.role ?? u.userRole ?? "").toLowerCase() === "assignee");
};

// 5. Retrieve issues assigned to a specific user by userID
export const getIssuesByUserId = async (userId) => {
  const res = await axios.get(`${API_BASE_URL}/${userId}/issues`);
  return res.data;
};

// 6. Retrieve issues assigned to a specific user by username
export const getIssuesByUserName = async (name) => {
  const res = await axios.get(`${API_BASE_URL}/name/${name}/issues`);
  return res.data;
};