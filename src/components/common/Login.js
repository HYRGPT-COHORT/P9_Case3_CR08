import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

function Login() {
  const [form, setForm] = useState({ email: "", password: "", role: "" });
  const { login } = useContext(AuthContext);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const result = await login(form.email, form.password, form.role);

    if (result?.status === "success") {
      const role = String(result.data?.role ?? form.role).toLowerCase();
      role === "owner" ? navigate("/dashboard/view") : navigate("/dashboard");
    } else {
      setErrorMsg(result?.message || "Login failed");
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center"
      style={{ background: "#f8fafc" }}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-10 col-md-7 col-lg-5">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                <h3 className="mb-1">Login</h3>
                <p className="text-muted mb-4" style={{ fontSize: 14 }}>
                  Sign in to continue
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      className="form-control"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      autoComplete="email"
                      placeholder="you@company.com"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input
                      className="form-control"
                      name="password"
                      type="password"
                      value={form.password}
                      onChange={handleChange}
                      required
                      placeholder="enter your password"
                      autoComplete="current-password"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Role</label>
                    <select
                      className="form-select"
                      name="role"
                      value={form.role}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Choose...</option>
                      <option value="assignee">Assignee</option>
                      <option value="owner">Project Owner</option>
                    </select>
                  </div>
                  {errorMsg ? <div className="alert alert-danger mb-3">{errorMsg}</div> : null}
                  <button type="submit" className="btn btn-primary w-100">
                    Sign In
                  </button>
                </form>
              </div>
            </div>
            <div className="text-center mt-3" style={{ fontSize: 14 }}>
              <span className="text-muted">Don't have an account?</span>{" "}
              <button
                type="button"
                className="btn btn-link p-0 align-baseline"
                onClick={() => navigate("/signup")}
              >
                Sign up
              </button>
            </div>
            <div
              className="text-center text-muted mt-3"
              style={{ fontSize: 12 }}
            >
              Tip: choose the correct role before signing in
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
