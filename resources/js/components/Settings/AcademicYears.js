import React, { useEffect, useState } from "react";
import axios from "axios";

const AcademicYears = () => {
  const [years, setYears] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState({ id: null, name: "", is_active: false });
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  const loadData = async () => {
    const res = await axios.get(showArchived ? "/academic-years/archived" : "/academic-years", { headers });
    setYears(res.data);
  };

  useEffect(() => {
    // reload when archived toggle changes
    loadData();
  }, [showArchived]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { name: form.name, is_active: form.is_active };
    if (form.id) await axios.put(`/academic-years/${form.id}`, payload, { headers });
    else await axios.post("/academic-years", payload, { headers });
    setForm({ id: null, name: "", is_active: false });
    loadData();
  };

  const handleEdit = (y) => setForm(y);
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this academic year?")) return;
    await axios.delete(`/academic-years/${id}`, { headers });
    loadData();
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this academic year?")) return;
    await axios.post(`/academic-years/${id}/restore`, {}, { headers });
    loadData();
  };

  const handleForceDelete = async (id) => {
    if (!window.confirm("Permanently delete this academic year? This cannot be undone.")) return;
    await axios.delete(`/academic-years/${id}/force`, { headers });
    loadData();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h4>Academic Years</h4>
        <div>
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'} me-2`} onClick={() => { setShowArchived(!showArchived); }}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="mb-3">
        <div className="row g-2 align-items-center">
          <div className="col-md-5">
            <input
              name="name"
              className="form-control"
              placeholder="e.g. 2025-2026"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="activeCheck"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              <label className="form-check-label" htmlFor="activeCheck">
                Active
              </label>
            </div>
          </div>
          <div className="col-md-4 d-flex gap-2">
            <button className="btn btn-success" type="submit">
              {form.id ? "Update" : "Add"}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setForm({ id: null, name: "", is_active: false })}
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
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {years.map((y) => (
            <tr key={y.id}>
              <td>{y.id}</td>
              <td>{y.name}</td>
              <td>{y.is_active ? "✅" : ""}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(y)}>
                  Edit
                </button>
                {!showArchived ? (
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(y.id)}>
                    Delete
                  </button>
                ) : (
                  <>
                    <button className="btn btn-sm btn-success me-2" onClick={() => handleRestore(y.id)}>
                      Restore
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleForceDelete(y.id)}>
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

export default AcademicYears;
