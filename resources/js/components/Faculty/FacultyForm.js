import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const FacultyForm = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // if editing
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    department_id: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    // load departments for dropdown
    axios
      .get("/departments", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => setDepartments(res.data))
      .catch(() => {});
    // if edit
    if (id) {
      axios
        .get(`/faculties/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        })
        .then((res) => setForm(res.data))
        .catch(() => {});
    }
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
      if (id) {
        await axios.put(`/faculties/${id}`, form, { headers });
      } else {
        await axios.post("/faculties", form, { headers });
      }
      navigate("/faculty");
    } catch (err) {
      setError("Please check input fields or email already exists.");
    }
  };

  return (
    <div className="container bg-white p-4 rounded shadow">
      <h3>{id ? "Edit Faculty" : "Add Faculty"}</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label>First Name</label>
            <input name="first_name" value={form.first_name} onChange={handleChange} className="form-control" required />
          </div>
          <div className="col-md-6 mb-3">
            <label>Last Name</label>
            <input name="last_name" value={form.last_name} onChange={handleChange} className="form-control" required />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} className="form-control" required />
          </div>
          <div className="col-md-6 mb-3">
            <label>Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="form-control" />
          </div>
        </div>

        <div className="mb-3">
          <label>Department</label>
          <select
            name="department_id"
            value={form.department_id || ""}
            onChange={handleChange}
            className="form-select"
          >
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <button className="btn btn-success me-2" type="submit">
          {id ? "Update" : "Save"}
        </button>
        <button className="btn btn-secondary" onClick={() => navigate("/faculty")} type="button">
          Cancel
        </button>
      </form>
    </div>
  );
};

export default FacultyForm;
