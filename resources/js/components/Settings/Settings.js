import React, { useState } from "react";
import Departments from "./Departments";
import Courses from "./Courses";
import AcademicYears from "./AcademicYears";

const Settings = () => {
  const [tab, setTab] = useState("departments");

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2>System Settings</h2>
      <ul className="nav nav-tabs mt-3">
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "departments" ? "active" : ""}`}
            onClick={() => setTab("departments")}
          >
            Departments
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "courses" ? "active" : ""}`}
            onClick={() => setTab("courses")}
          >
            Courses
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "academic_years" ? "active" : ""}`}
            onClick={() => setTab("academic_years")}
          >
            Academic Years
          </button>
        </li>
      </ul>

      <div className="mt-4">
        {tab === "departments" && <Departments />}
        {tab === "courses" && <Courses />}
        {tab === "academic_years" && <AcademicYears />}
  {/* Faculties tab removed per request */}
      </div>
    </div>
  );
};

export default Settings;
 
