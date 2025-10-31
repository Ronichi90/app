import { useEffect, useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

// Pages
import LandingPage from "@/pages/LandingPage";
import UserDashboard from "@/pages/user/UserDashboard";
import SubmitWaste from "@/pages/user/SubmitWaste";
import MySubmissions from "@/pages/user/MySubmissions";
import RewardsCatalog from "@/pages/user/RewardsCatalog";
import MyRedemptions from "@/pages/user/MyRedemptions";
import UserProfile from "@/pages/user/UserProfile";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import ManageSubmissions from "@/pages/admin/ManageSubmissions";
import ManageRewards from "@/pages/admin/ManageRewards";
import ManageRedemptions from "@/pages/admin/ManageRedemptions";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Axios interceptor for auth
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

function ProtectedRoute({ children, requireAdmin = false }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requireAdmin && user.role !== "admin") {
    return <Navigate to="/user/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          
          {/* User Routes */}
          <Route
            path="/user/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/submit"
            element={
              <ProtectedRoute>
                <SubmitWaste />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/submissions"
            element={
              <ProtectedRoute>
                <MySubmissions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/rewards"
            element={
              <ProtectedRoute>
                <RewardsCatalog />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/redemptions"
            element={
              <ProtectedRoute>
                <MyRedemptions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/profile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          
          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/submissions"
            element={
              <ProtectedRoute requireAdmin={true}>
                <ManageSubmissions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/rewards"
            element={
              <ProtectedRoute requireAdmin={true}>
                <ManageRewards />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/redemptions"
            element={
              <ProtectedRoute requireAdmin={true}>
                <ManageRedemptions />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" expand={true} richColors />
    </div>
  );
}

export default App;
