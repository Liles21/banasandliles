import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { confirmDelete, successAlert, errorAlert } from "../utils/alerts";

const FacultyList = () => {
  const [faculties, setFaculties] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');

  // refs used to prevent overlapping requests and implement simple backoff on 429
  const loadingRef = useRef(false);
  const backoffRef = useRef(null);

  const loadData = async (pg = 1, q = "") => {
    if (loadingRef.current) return;
    // If we're in a backoff period after a 429, block requests until it expires
    if (backoffRef.current && Date.now() < backoffRef.current) {
      const secs = Math.ceil((backoffRef.current - Date.now()) / 1000);
      errorAlert(`(429) Too Many Attempts. Try again in ${secs} second(s).`);
      return;
    }

    loadingRef.current = true;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      const headers = { Authorization: `Bearer ${token}` };
      // use relative URL (axios.defaults.baseURL is set in bootstrap.js)
    const params = new URLSearchParams();
    params.set('page', pg);
    if (q) params.set('search', q);
    if (selectedDepartment) params.set('department_id', selectedDepartment);
    const base = showArchived ? '/faculties/archived' : '/faculties';
    const res = await axios.get(base + '?' + params.toString(), { headers });
      setFaculties(res.data.data || res.data || []);
      if (res.data && res.data.meta) setLastPage(res.data.meta.last_page);
      setPage(pg);
    } catch (err) {
      console.error("Failed to load faculties:", err, err.response && err.response.data);
      // If we're being rate-limited by the server, set a short client-side backoff
      if (err.response && err.response.status === 429) {
        // block for 30 seconds
        backoffRef.current = Date.now() + 30 * 1000;
        errorAlert(`(429) Too Many Attempts. Please wait 30 seconds before retrying.`);
        return;
      }
      if (err.response && err.response.status === 401) {
        // token invalid/expired - clear and redirect to login
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }
      const status = err.response?.status;
      const data = err.response?.data;
      const msg = (data && (data.message || JSON.stringify(data))) || err.message || "Failed to load data.";
      errorAlert(`(${status || "err"}) ${msg}`);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // load departments for dropdown
    axios.get('/departments').then(r => setDepartments(r.data)).catch(()=>{});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // reload when toggling archived view
    loadData(1, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showArchived]);

  useEffect(() => {
    loadData(1, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDepartment]);

  // Archive (soft-delete) when viewing active list; restore/force when viewing archived
  const handleArchive = async (id) => {
    if (!window.confirm("Archive this faculty?")) return;
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      await axios.post(`/faculties/${id}/archive`, {}, { headers: { Authorization: `Bearer ${token}` } });
      successAlert("Faculty archived");
      loadData(page);
    } catch (err) {
      console.error("Failed to archive faculty:", err);
      const msg = err.response?.data?.message || err.message || "Failed to archive.";
      errorAlert(msg);
    }
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this faculty?")) return;
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      await axios.post(`/faculties/${id}/restore`, {}, { headers: { Authorization: `Bearer ${token}` } });
      successAlert("Faculty restored");
      loadData(page);
    } catch (err) {
      console.error("Failed to restore faculty:", err);
      const msg = err.response?.data?.message || err.message || "Failed to restore.";
      errorAlert(msg);
    }
  };

  const handleForceDelete = async (id) => {
    const ok = await confirmDelete("Permanently delete faculty?", "This will remove the record permanently.");
    if (!ok) return;
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      await axios.delete(`/faculties/${id}/force`, { headers: { Authorization: `Bearer ${token}` } });
      successAlert("Faculty permanently deleted");
      loadData(page);
    } catch (err) {
      console.error("Failed to permanently delete faculty:", err);
      const msg = err.response?.data?.message || err.message || "Failed to delete permanently.";
      errorAlert(msg);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadData(1, search);
  };

  return (
    <div className="faculty-page">
      <div className="d-flex justify-content-between align-items-center mb-3 faculty-header">
        <h2>Faculty Management</h2>
        <div>
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'} me-2`} onClick={() => setShowArchived(!showArchived)}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
          <Link to="/faculty/add" className="btn btn-primary">Add Faculty</Link>
        </div>
      </div>

      <form className="d-flex mb-3" onSubmit={handleSearch}>
        <input
          className="form-control me-2"
          placeholder="Search faculty..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-select me-2" value={selectedDepartment} onChange={e => setSelectedDepartment(e.target.value)} style={{width:200}}>
          <option value="">All Departments</option>
          {departments.map(d => (<option key={d.id} value={d.id}>{d.name}</option>))}
        </select>
        <button className="btn btn-outline-secondary">Search</button>
      </form>

      <table className="table table-bordered bg-white">
        <thead className="table-light">
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th width="150">Actions</th>
          </tr>
        </thead>
        <tbody>
          {faculties.map((f) => (
            <tr key={f.id}>
              <td>{f.id}</td>
              <td>{f.first_name} {f.last_name}</td>
              <td>{f.email}</td>
              <td>{f.department?.name}</td>
              <td>
                {!showArchived ? (
                  <>
                    <Link to={`/faculty/edit/${f.id}`} className="btn btn-sm btn-warning me-2">Edit</Link>
                    <button className="btn btn-sm btn-danger" onClick={() => handleArchive(f.id)}>Archive</button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-sm btn-success me-2" onClick={() => handleRestore(f.id)}>Restore</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleForceDelete(f.id)}>Delete Permanently</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <nav className="mt-3">
        <ul className="pagination">
          {Array.from({ length: lastPage }, (_, i) => (
            <li key={i} className={`page-item ${page === i + 1 ? "active" : ""}`}>
              <button className="page-link" onClick={() => loadData(i + 1)}>{i + 1}</button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default FacultyList;
