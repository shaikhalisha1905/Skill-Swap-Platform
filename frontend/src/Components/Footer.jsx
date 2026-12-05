
import { Link } from "react-router-dom";
import "../Style/Footer.css";

function Footer() {
  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="common-footer">
      <div className="footer-container">

        {/* LOGO AND DESCRIPTION */}
        <div className="footer-section footer-about">
          <Link to="/home" className="footer-logo" >
            Skill<span>Swap</span>
          </Link>

          <p style={{fontSize:"17px"}}>
            SkillSwap is a platform where students can share their
            knowledge, learn new skills, and grow together.
          </p>
        </div>

        {/* QUICK LINKS */}
        <div className="footer-section">
          <h3>Quick Links</h3>

          <ul className="footer-links">
            <li><Link to="/home">Home</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>

        {/* CONTACT INFORMATION */}
        <div className="footer-section">
          <h3>Contact Information</h3>

          <p>Have any questions or suggestions?</p>

          <Link to="/contact" className="footer-contact-link">
            Contact Us
          </Link>
        </div>

      </div>

      {/* BACK TO TOP BUTTON */}
      <div className="footer-back-to-top">
        <button
          type="button"
          onClick={handleBackToTop}
          aria-label="Back to top"
        >
          ↑ Back to Top
        </button>
      </div>

      {/* COPYRIGHT */}
      <div className="footer-bottom">
        <p style={{fontSize:"14px"}}>Copyright © 2026 SkillSwap Platform. All Rights Reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
