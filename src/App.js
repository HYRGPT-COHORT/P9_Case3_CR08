import "./App.css";
import Signup from "./components/common/Signup";
import Login from "./components/common/Login";
import { AuthProvider } from "./context/AuthContext";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Dashboard from "./Dashboard";
import CreateProject from "./components/admin/createProject";
import CreateIssue from "./components/admin/createIssue";
import ProjectDashboard from "./components/admin/projectDashboard";
import IssueDetails from "./IssueDetails";
import EditIssue from "./components/admin/editIssue";
import AssigneeIssueDetails from "./components/assignee/assigneeIssueDetails";
import NotFound from "./notFound";
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard/>}>
            <Route path="view" element={<ProjectDashboard />} />
            <Route path="createProject" element={<CreateProject />} />
            <Route path="createIssue" element={<CreateIssue/>}/>
            <Route path="issues/:issueId" element={<IssueDetails />} />
            <Route path="issues/:issueId/edit" element={<EditIssue />} />
            <Route path="assignee/issues/:issueId" element={<AssigneeIssueDetails/>}/>
          </Route>
          <Route path="*" element={<NotFound/>}/>
          
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
