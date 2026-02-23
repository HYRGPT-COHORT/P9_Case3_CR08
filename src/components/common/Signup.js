import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerNewUser } from "../../services/userService";

function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    profile: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerNewUser(form);
      navigate("/"); // change to your login route if needed
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Signup failed");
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
                <h3 className="mb-1">Sign Up</h3>
                <p className="text-muted mb-4" style={{ fontSize: 14 }}>
                  Create your account to continue
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input
                      className="form-control"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Your name"
                      autoComplete="name"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      className="form-control"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="you@company.com"
                      autoComplete="email"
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
                      placeholder="enter password here.."
                      autoComplete="new-password"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Role</label>
                    <select
                      className="form-select"
                      name="role"
                      value={form.role}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Choose...</option>
                      <option value="owner">Project Owner</option>
                      <option value="assignee">Assignee</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Profile Pic URL</label>
                    <input
                      className="form-control"
                      name="profile"
                      type="url"
                      value={form.profile}
                      onChange={handleChange}
                      placeholder="https://example.com/photo.jpg"
                      required
                    />
                    
                  </div>

                  <button type="submit" className="btn btn-primary w-100">
                    Create Account
                  </button>
                </form>
              </div>
            </div>

            <div className="text-center mt-3" style={{ fontSize: 14 }}>
              <span className="text-muted">Already have an account?</span>{" "}
              <button
                type="button"
                className="btn btn-link p-0 align-baseline"
                onClick={() => navigate("/")}
              >
                Sign in
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;