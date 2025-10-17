import React, { useEffect, useState } from "react";
import axios from "axios";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState({ id: null, code: "", title: "", department_id: "" });
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  const loadData = async () => {
    const [cRes, dRes] = await Promise.all([
      // request archived or active courses depending on toggle
      axios.get(showArchived ? "/courses/archived" : "/courses", { headers }),
      axios.get("/departments", { headers }),
    ]);
    setCourses(cRes.data);
    setDepartments(dRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // reload courses when toggling archived view
    loadData();
  }, [showArchived]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.id) await axios.put(`/courses/${form.id}`, form, { headers });
    else await axios.post("/courses", form, { headers });
    setForm({ id: null, code: "", title: "", department_id: "" });
    loadData();
  };

  const handleEdit = (c) => setForm(c);
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    await axios.delete(`/courses/${id}`, { headers });
    loadData();
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this course?")) return;
    await axios.post(`/courses/${id}/restore`, {}, { headers });
    loadData();
  };

  const handleForceDelete = async (id) => {
    if (!window.confirm("Permanently delete this course? This cannot be undone.")) return;
    await axios.delete(`/courses/${id}/force`, { headers });
    loadData();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h4>Courses</h4>
        <div>
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'} me-2`} onClick={() => setShowArchived(!showArchived)}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="mb-3">
        <div className="row g-2">
          <div className="col-md-2">
            <input
              name="code"
              className="form-control"
              placeholder="Code"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              required
            />
          </div>
          <div className="col-md-4">
            <input
              name="title"
              className="form-control"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <select
              name="department_id"
              className="form-select"
              value={form.department_id || ""}
              onChange={(e) => setForm({ ...form, department_id: e.target.value })}
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button className="btn btn-success" type="submit">
              {form.id ? "Update" : "Add"}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setForm({ id: null, code: "", title: "", department_id: "" })}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>#</th>
            <th>Code</th>
            <th>Title</th>
            <th>Department</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.code}</td>
              <td>{c.title}</td>
              <td>{c.department?.name}</td>
              <td>
                {!showArchived ? (
                  <>
                    <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(c)}>
                      Edit
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}>
                      Archive
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-sm btn-success me-2" onClick={() => handleRestore(c.id)}>
                      Restore
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleForceDelete(c.id)}>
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

export default Courses;
