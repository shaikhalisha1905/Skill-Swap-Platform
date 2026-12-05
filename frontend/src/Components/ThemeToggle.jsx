import "../Style/ThemeToggle.css"

function ThemeToggle({ darkMode, setDarkMode }) {
  return (
    <button
      type="button"
      className={`theme-switch ${darkMode ? "is-dark" : ""}`}
      onClick={() => setDarkMode(!darkMode)}
      role="switch"
      aria-checked={darkMode}
      aria-label="Toggle dark mode"
      title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span className="theme-switch-icon sun">☀</span>
      <span className="theme-switch-icon moon">☾</span> 
      <span className="theme-switch-knob" />
    </button>
  );
}

export default ThemeToggle;
