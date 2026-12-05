
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../Style/Navbar.css";

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function Navbar({ darkMode, setDarkMode }) {
  const [user, setUser] = useState(getSavedUser);
  const [menuOpen, setMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Update user details when the page changes
  useEffect(() => {
    setUser(getSavedUser());
    setMenuOpen(false);
  }, [location.pathname]);


const handleLogout = () => {
  localStorage.removeItem("user");
  setUser(null);
  setMenuOpen(false);
  navigate("/home", { replace: true });
};
  const isAdmin = user?.role === "admin";
  const isStudent = user && user.role !== "admin";

  const brandLink = isAdmin
    ? "/admin-dashboard"
    : isStudent
    ? "/dashboard"
    : "/home";

  const navLinkClass = ({ isActive }) =>
    isActive ? "common-nav-link active" : "common-nav-link";

  return (
    <nav className="common-navbar">

      {/* LOGO */}
      <NavLink to={brandLink} className="common-nav-logo">
        Skill<span>Swap</span>
      </NavLink>

      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        className="navbar-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      {/* NAVIGATION LINKS */}
      <div
        className={`common-nav-content ${
          menuOpen ? "show-menu" : ""
        }`}
      >
        <div className="common-nav-links">

          {/* VISITOR NAVBAR */}
          {!user && (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Login
              </NavLink>

              <NavLink to="/register" className={navLinkClass}>
                Registration
              </NavLink>

              <NavLink to="/home" className={navLinkClass}>
                Home
              </NavLink>

              <NavLink to="/about" className={navLinkClass}>
                About
              </NavLink>

              <NavLink to="/contact" className={navLinkClass}>
                Contact Us
              </NavLink>
            </>
          )}

          {/* STUDENT NAVBAR */}
          {isStudent && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>

              <NavLink to="/home" className={navLinkClass}>
                Home
              </NavLink>

              <NavLink to="/add-skill" className={navLinkClass}>
                Add Skill
              </NavLink>

              <NavLink to="/my-skills" className={navLinkClass}>
                My Skills
              </NavLink>

              <NavLink to="/requests" className={navLinkClass}>
                Requests
              </NavLink>

              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>

              <button
                type="button"
                className="common-nav-link logout-link"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}

          {/* ADMIN NAVBAR */}
          {isAdmin && (
            <>
              <NavLink
                to="/admin-dashboard"
                className={navLinkClass}
              >
                Dashboard
              </NavLink>

              <NavLink
                to="/admin-approval"
                className={navLinkClass}
              >
                Skill Approval
              </NavLink>

              <NavLink
                to="/admin-students"
                className={navLinkClass}
              >
                Students
              </NavLink>

              <NavLink to="/home" className={navLinkClass}>
                Home
              </NavLink>

              <button
                type="button"
                className="common-nav-link logout-link"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}

        </div>

        {/* DARK / LIGHT MODE - ALWAYS LAST */}
        <div className="common-theme-toggle">
          <ThemeToggle
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
