import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Reports = () => {
  const [studentData, setStudentData] = useState([]);
  const [facultyData, setFacultyData] = useState([]);
  const [reportType, setReportType] = useState("faculty"); // 'students' | 'faculty'
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [students, faculty] = await Promise.all([
          axios.get("/reports/students-by-major", { headers }),
          axios.get("/reports/faculty-by-department", { headers }),
        ]);
        setStudentData(students.data);
        setFacultyData(faculty.data);
      } catch (e) {
        console.error("Error fetching reports", e);
      }
    };
    fetchReports();
  }, []);

  const studentChart = {
    labels: studentData.map((s) => s.major),
    datasets: [
      {
        label: "Students per Major",
        data: studentData.map((s) => s.students_count),
        backgroundColor: "#4e73df",
      },
    ],
  };

  const facultyChart = {
    labels: facultyData.map((f) => f.department),
    datasets: [
      {
        label: "Faculty per Department",
        data: facultyData.map((f) => f.faculty_count),
        backgroundColor: "#1cc88a",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Reports Overview" },
    },
  };

  return (
    <div className="reports-page">
      <h2 className="mb-4">Reports</h2>

      <div className="container-card">
        <div className="filters-row">
          <div className="filters-left">
            <div className="report-toggle" role="tablist" aria-label="Report Type">
              <button
                onClick={() => setReportType("students")}
                className={`btn btn-sm ${reportType === 'students' ? 'active' : ''}`}
              >Students</button>
              <button
                onClick={() => setReportType("faculty")}
                className={`btn btn-sm ${reportType === 'faculty' ? 'active' : ''}`}
              >Faculty</button>
            </div>

            <select
              className="filter-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option>All</option>
              {Array.from(new Set(facultyData.map(f => f.department).filter(Boolean))).map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <button className="generate-btn">Generate Report</button>
          </div>
        </div>

        <div className="report-preview">
          <div className="preview-card mt-4">
            <div className="mb-3">
              <strong>Report Preview</strong>
              <div className="small text-muted">{reportType === 'faculty' ? `Faculty data filtered by department: ${departmentFilter}` : `Students data filtered by department: ${departmentFilter}`}</div>
            </div>

            {reportType === 'faculty' ? (
              <table>
                <thead>
                  <tr>
                    <th>Faculty Number</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Year Hired</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {facultyData
                    .filter(f => departmentFilter === 'All' ? true : f.department === departmentFilter)
                    .slice(0, 50)
                    .map((f) => (
                      <tr key={f.id} className="clickable-row" onClick={() => window.location.assign(`/faculty/edit/${f.id}`)}>
                        <td>{f.faculty_number || f.id}</td>
                        <td>{f.name}</td>
                        <td>{f.email}</td>
                        <td>{f.department}</td>
                        <td>{f.position}</td>
                        <td>{f.year_hired}</td>
                        <td><span className="badge-active">active</span></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Student Number</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Major</th>
                    <th>Year</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentData
                    .filter(s => departmentFilter === 'All' ? true : s.department === departmentFilter)
                    .slice(0, 50)
                    .map((s) => (
                      <tr key={s.id} className="clickable-row" onClick={() => window.location.assign(`/students/edit/${s.id}`)}>
                        <td>{s.student_number || s.id}</td>
                        <td>{s.name}</td>
                        <td>{s.email}</td>
                        <td>{s.major}</td>
                        <td>{s.year}</td>
                        <td>{s.status || 'active'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="summary-row">
            <div className="summary-card">
              <div className="big">{facultyData.length}</div>
              <div className="label">Total Faculty in Report</div>
            </div>
            <div className="summary-card">
              <div className="big">{new Set(facultyData.map(f => f.department)).size}</div>
              <div className="label">Departments</div>
            </div>
            <div className="summary-card">
              <div className="big">{new Set(facultyData.map(f => f.position)).size}</div>
              <div className="label">Positions</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;

