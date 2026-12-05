import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Navbar from "./Components/Navbar";
import ProtectedRoute from "./Components/ProtectedRoute";
import Footer from "./Components/Footer";
import Login from "./Components/Login";
import Register from "./Components/Register";
import Dashboard from "./Components/Dashboard";
import ForgotPassword from "./Components/ForgotPassword";
import AddSkill from "./Components/AddSkill";
import MySkills from "./Components/MySkills";
import Request from "./Components/Requests";
import UpdateSkill from "./Components/UpdateSkill";
import AdminApproval from "./Components/AdminApproval";
import AdminDashboard from "./Components/AdminDashboard";
import Exchange from "./Components/Exchange";
import Home from "./Components/Home";
import About from "./Components/About";
import Contact from "./Components/Contact";
import Profile from "./Components/Profile";
import AdminStudents from "./Components/AdminStudents";

function App() {
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("skillswap-theme") === "dark"
  );

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );

    localStorage.setItem(
      "skillswap-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  return (
    <BrowserRouter>
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <Routes>
        {/* PUBLIC PAGES */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* AUTHENTICATION */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* STUDENT PAGES */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRole="student">
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRole="student">
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/requests"
          element={
            <ProtectedRoute allowedRole="student">
              <Request />
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-skill"
          element={
            <ProtectedRoute allowedRole="student">
              <AddSkill />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-skills"
          element={
            <ProtectedRoute allowedRole="student">
              <MySkills />
            </ProtectedRoute>
          }
        />

        <Route
          path="/update-skill/:id"
          element={
            <ProtectedRoute allowedRole="student">
              <UpdateSkill />
            </ProtectedRoute>
          }
        />

        <Route
          path="/exchange/:requestId"
          element={
            <ProtectedRoute allowedRole="student">
              <Exchange />
            </ProtectedRoute>
          }
        />

        {/* ADMIN PAGES */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin-students"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminStudents />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin-approval"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminApproval />
            </ProtectedRoute>
          }
        />

        {/* INVALID ROUTE */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;