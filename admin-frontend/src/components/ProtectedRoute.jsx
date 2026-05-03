import React from "react";
import { Navigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";

const ProtectedRoute = ({ children }) => {
  const { admin, isAdmin, loading } = useAdminAuth();

  if (loading) return <div>Loading...</div>;
  if (!admin || !isAdmin) return <Navigate to="/login" replace />;
  return children;
};

export default ProtectedRoute;
