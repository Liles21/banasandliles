import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link, useLocation } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const successMsg = location.state?.success || null;
  const infoMsg = location.state?.info || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post("/login", { email, password });
      const token = res.data.token;
      // persist token
      localStorage.setItem("token", token);
      // set axios defaults for subsequent requests (both import and window axios)
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      if (window.axios && window.axios.defaults) {
        window.axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }
  // navigate back to original path if present, otherwise dashboard
  const dest = (location.state && location.state.from) ? location.state.from : "/";
  navigate(dest, { replace: true });
    } catch (err) {
      // prefer backend message when available
      const msg = err?.response?.data?.message || err?.response?.data?.errors?.email?.[0] || "Invalid credentials";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center vh-100 bg-light">
      <div className="card shadow p-4" style={{ width: "350px" }}>
        <h3 className="text-center mb-3">School System Login</h3>
  {successMsg && <div className="alert alert-success">{successMsg}</div>}
  {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-primary w-100" type="submit">
            Login
          </button>
        </form>
        <div className="text-center mt-3">
          <small>Don't have an account? <Link to="/register">Sign up</Link></small>
        </div>
      </div>
    </div>
  );
};

export default Login;
