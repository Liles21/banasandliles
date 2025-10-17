import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const StudentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ student_number: "", first_name: "", last_name: "", major_id: "", department_id: "", academic_year_id: "", email: "" });
  const [majors, setMajors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [years, setYears] = useState([]);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
    axios.get("/departments", { headers }).then((r) => setDepartments(r.data));
    axios.get("/majors", { headers }).then((r) => setMajors(r.data));
  axios.get("/academic-years", { headers }).then((r) => setYears(r.data));

    if (id) {
      axios.get(`/students/${id}`, { headers }).then((r) => setForm(r.data));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) {
        await axios.put(`/students/${id}`, form, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      } else {
        await axios.post('/students', form, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      }
      navigate('/students');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2>{id ? 'Edit' : 'Add'} Student</h2>
      <form onSubmit={handleSubmit} className="bg-white p-3 rounded">
        <div className="mb-3">
          <label>Student Number</label>
          <input className="form-control" value={form.student_number} onChange={e => setForm({...form, student_number: e.target.value})} required />
        </div>
        <div className="mb-3">
          <label>First name</label>
          <input className="form-control" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} required />
        </div>
        <div className="mb-3">
          <label>Last name</label>
          <input className="form-control" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} required />
        </div>

        <div className="mb-3">
          <label>Major</label>
          <select className="form-control" value={form.major_id} onChange={e => setForm({...form, major_id: e.target.value})}>
            <option value="">-- Select --</option>
            {majors.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>

        <div className="mb-3">
          <label>Department</label>
          <select className="form-control" value={form.department_id} onChange={e => setForm({...form, department_id: e.target.value})}>
            <option value="">-- Select --</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>

        <div className="mb-3">
          <label>Academic Year</label>
          <select className="form-control" value={form.academic_year_id} onChange={e => setForm({...form, academic_year_id: e.target.value})}>
            <option value="">-- Select --</option>
            {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
          </select>
        </div>

        <div className="mb-3">
          <label>Email</label>
          <input type="email" className="form-control" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
        </div>

        <button className="btn btn-primary">Save</button>
      </form>
    </div>
  );
};

export default StudentForm;
