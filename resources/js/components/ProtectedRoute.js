import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  let token = null;
  try {
    token = localStorage.getItem("token");
  } catch (e) {
    // localStorage may be unavailable in some environments
  }

  const location = useLocation();

  if (!token) {
    // If axios was previously set with a token, clear it to avoid accidental API calls
    try {
      if (window && window.axios && window.axios.defaults && window.axios.defaults.headers) {
        delete window.axios.defaults.headers.common["Authorization"];
      }
    } catch (e) {
      // ignore
    }

    // Redirect to login, preserving the attempted location
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute;
