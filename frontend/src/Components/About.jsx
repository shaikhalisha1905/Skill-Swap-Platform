
import { Link } from "react-router-dom";
import "../Style/About.css";

function About() {
  return (
    <div className="about-page">

      <section className="about-hero">
        <span className="about-tag">ABOUT OUR PLATFORM</span>
        <h1>Learn. Share. Grow.</h1>
        <p>
          A student-focused platform where knowledge connects
          people and every skill creates an opportunity to learn.
        </p>
        <Link to="/register" className="about-cta">
          Join SkillSwap
        </Link>
      </section>

      <main className="about-container">

        <section className="about-card">
          <span className="about-label">OUR MISSION</span>
          <h2>Learning is better together.</h2>
          <p>
            SkillSwap is designed to encourage students to
            share their knowledge, discover new skills and
            learn from one another. Students can list the
            skills they can teach, explore skills they want
            to learn and connect through skill exchange.
          </p>
        </section>

        <h2 className="about-section-title">
          What can you do with SkillSwap?
        </h2>

        <div className="about-grid">

          <div className="about-box">
            <div className="about-icon">↗</div>
            <h3>Share Your Skills</h3>
            <p>
              Add the skills you know and help other students
              learn from your knowledge.
            </p>
          </div>

          <div className="about-box">
            <div className="about-icon">✦</div>
            <h3>Discover & Learn</h3>
            <p>
              Explore approved skills and find opportunities
              to develop your knowledge.
            </p>
          </div>

          <div className="about-box">
            <div className="about-icon">⇄</div>
            <h3>Exchange Knowledge</h3>
            <p>
              Connect your teaching skills with the skills
              you want to learn from others.
            </p>
          </div>

        </div>

        <section className="about-how">
          <h2>How SkillSwap Works</h2>

          <div className="about-steps">

            <div>
              <span>01</span>
              <h3>Create an Account</h3>
              <p>Register and set up your student profile.</p>
            </div>

            <div>
              <span>02</span>
              <h3>Add Your Skills</h3>
              <p>
                Share what you can teach and what you want to learn.
              </p>
            </div>

            <div>
              <span>03</span>
              <h3>Start Learning</h3>
              <p>
                Explore skills and send exchange requests.
              </p>
            </div>

          </div>
        </section>

        <section className="about-bottom">
          <h2>Your next skill starts with a connection.</h2>
          <p>Join a community built around sharing knowledge.</p>
          <Link to="/register" className="about-cta">
            Get Started
          </Link>
        </section>

      </main>
    </div>
  );
}

export default About;
