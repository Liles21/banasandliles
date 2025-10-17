import React, { useEffect, useState } from "react";
import axios from "axios";

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ id: null, name: "", description: "" });
  const [showArchived, setShowArchived] = useState(false);

  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  const loadData = async () => {
    const path = showArchived ? "/departments/archived" : "/departments";
    const res = await axios.get(path, { headers });
    setDepartments(res.data || res.data.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadData();
  }, [showArchived]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.id) await axios.put(`/departments/${form.id}`, form, { headers });
    else await axios.post("/departments", form, { headers });
    setForm({ id: null, name: "", description: "" });
    loadData();
  };

  const handleEdit = (d) => setForm(d);

  const handleDelete = async (id) => {
    if (!window.confirm("Archive this department?")) return;
    await axios.post(`/departments/${id}/archive`, {}, { headers });
    loadData();
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this department?")) return;
    await axios.post(`/departments/${id}/restore`, {}, { headers });
    loadData();
  };

  const handleForceDelete = async (id) => {
    if (!window.confirm("Permanently delete this department? This cannot be undone.")) return;
    await axios.delete(`/departments/${id}/force`, { headers });
    loadData();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h4>Departments</h4>
        <div>
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'} me-2`} onClick={() => setShowArchived(!showArchived)}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-3">
        <div className="row g-2">
          <div className="col-md-4">
            <input
              name="name"
              className="form-control"
              placeholder="Department Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-5">
            <input
              name="description"
              className="form-control"
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button className="btn btn-success" type="submit">
              {form.id ? "Update" : "Add"}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setForm({ id: null, name: "", description: "" })}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

  <table className="table table-bordered">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {departments.map((d) => (
            <tr key={d.id}>
              <td>{d.id}</td>
              <td>{d.name}</td>
              <td>{d.description}</td>
              <td>
                {!showArchived ? (
                  <>
                    <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(d)}>
                      Edit
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d.id)}>
                      Archive
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-sm btn-success me-2" onClick={() => handleRestore(d.id)}>
                      Restore
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleForceDelete(d.id)}>
                      Delete Permanently
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Departments;
