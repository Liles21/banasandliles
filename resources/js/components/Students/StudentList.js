import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { confirmDelete, successAlert, errorAlert } from "../utils/alerts";

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [majors, setMajors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedMajor, setSelectedMajor] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');

  const loadData = async (p = 1, q = "") => {
    setLoading(true);
    try {
      // build query params
      const params = new URLSearchParams();
      params.set('page', p);
      if (q) params.set('search', q);
      if (selectedMajor) params.set('major_id', selectedMajor);
      if (selectedDepartment) params.set('department_id', selectedDepartment);

      const base = showArchived ? '/students/archived' : '/students';
      const res = await axios.get(base + '?' + params.toString());
      const data = res.data.data || res.data;
      setStudents(data || []);
      const meta = res.data.meta || {};
      setLastPage(meta.last_page || 1);
      setPage(p);
    } catch (err) {
      console.error(err);
      errorAlert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // fetch majors and departments for filters
    axios.get('/majors').then(r => setMajors(r.data)).catch(()=>{});
    axios.get('/departments').then(r => setDepartments(r.data)).catch(()=>{});
  }, []);

  // reload when archived toggle changes
  useEffect(() => {
    loadData(1, query);
  }, [showArchived]);

  useEffect(() => {
    // reload when filters change
    loadData(1, query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMajor, selectedDepartment]);

  const handleDelete = async (id) => {
    // Archive action (soft delete)
    const ok = await confirmDelete("Archive student", "This will archive (soft-delete) the student record. You can restore it later.");
    if (!ok) return;
    setLoading(true);
    try {
      await axios.post(`/students/${id}/archive`);
      successAlert("Student archived");
      // reload current page
      loadData(page, query);
    } catch (err) {
      console.error(err);
      errorAlert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    setLoading(true);
    try {
      await axios.post(`/students/${id}/restore`);
      successAlert('Student restored');
      loadData(page, query);
    } catch (err) {
      console.error(err);
      errorAlert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForceDelete = async (id) => {
    const ok = await confirmDelete("Permanently delete student", "This will permanently remove the student record and cannot be undone.");
    if (!ok) return;
    setLoading(true);
    try {
      await axios.delete(`/students/${id}/force`);
      successAlert('Student permanently deleted');
      loadData(page, query);
    } catch (err) {
      console.error(err);
      errorAlert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadData(1, query);
  };

  const changePage = (p) => {
    if (p < 1 || p > lastPage) return;
    loadData(p, query);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h2>Student Management</h2>
      </div>

      <div className="d-flex justify-content-between align-items-center my-3">
        <form className="row g-2" onSubmit={handleSearch}>
        <div className="col-auto">
          <input
            className="form-control"
            placeholder="Search students..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="col-auto">
          <select className="form-select" value={selectedMajor} onChange={e => setSelectedMajor(e.target.value)}>
            <option value="">All Majors</option>
            {majors.map(m => (<option key={m.id} value={m.id}>{m.name}</option>))}
          </select>
        </div>
        <div className="col-auto">
          <select className="form-select" value={selectedDepartment} onChange={e => setSelectedDepartment(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map(d => (<option key={d.id} value={d.id}>{d.name}</option>))}
          </select>
        </div>
        <div className="col-auto">
          <button className="btn btn-outline-secondary" type="submit" disabled={loading}>Search</button>
        </div>
        </form>

        <div>
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'} me-2`} onClick={() => { setShowArchived(!showArchived); }}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
          {!showArchived && (
            <Link to="/students/add" className="btn btn-primary">Add Student</Link>
          )}
        </div>
      </div>

      <div className="table-responsive bg-white shadow-sm rounded">
        <table className="table table-striped mb-0">
          <thead>
            <tr>
              <th>Student No</th>
              <th>Name</th>
              <th>Major</th>
              <th>Department</th>
              <th>Academic Year</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-4">Loading...</td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-4">No students found.</td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id}>
                  <td>{s.student_number}</td>
                  <td>{s.first_name} {s.last_name}</td>
                  <td>{s.major?.name}</td>
                  <td>{s.department?.name}</td>
                  <td>{s.academic_year?.name}</td>
                  <td>
                    { !showArchived ? (
                      <>
                        <Link to={`/students/edit/${s.id}`} className="btn btn-sm btn-warning me-2">Edit</Link>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s.id)}>Archive</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-success me-2" onClick={() => handleRestore(s.id)}>Restore</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleForceDelete(s.id)}>Delete Permanently</button>
                      </>
                    ) }
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <nav className="mt-3" aria-label="Page navigation">
        <ul className="pagination">
          <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => changePage(page - 1)} disabled={page <= 1 || loading}>Previous</button>
          </li>
          {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
            <li key={p} className={`page-item ${p === page ? "active" : ""}`}>
              <button className="page-link" onClick={() => changePage(p)} disabled={loading}>{p}</button>
            </li>
          ))}
          <li className={`page-item ${page >= lastPage ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => changePage(page + 1)} disabled={page >= lastPage || loading}>Next</button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default StudentList;
