
import { useState } from "react";
import "../Style/Contact.css";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitted(false);
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/contact/send",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            subject,
            message,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSubmitted(true);
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      } else {
        setError(data.message || "Failed to send message.");
      }
    } catch (error) {
      console.error(error);
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">

      <section className="contact-hero">
        <span>WE'RE HERE TO HELP</span>
        <h1>Let's Talk!</h1>
        <p>
          Have a question, suggestion, or feedback about SkillSwap?
          Send us a message and we'll be happy to hear from you.
        </p>
      </section>

      <main className="contact-container">

        <div className="contact-info">
          <h2>Get in Touch</h2>
          <p>
            Your feedback helps us make SkillSwap a better
            learning and knowledge-sharing platform.
          </p>

          <div className="contact-item">
            <div className="contact-icon">@</div>
            <div>
              <strong>Email Support</strong>
              <span>Send your message using the contact form.</span>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-icon">S</div>
            <div>
              <strong>Our Platform</strong>
              <span>Student Skill Sharing Platform</span>
            </div>
          </div>

          <div className="contact-note">
            <strong>Have a suggestion?</strong>
            <p>
              We welcome ideas and feedback that can improve
              the learning experience for students.
            </p>
          </div>
        </div>

        <div className="contact-card">
          <h2>Send Us a Message</h2>
          <p className="contact-form-subtitle">
            Fill in the details below.
          </p>

          <form onSubmit={handleSubmit}>

            <label htmlFor="contact-name">Full Name</label>
            <input
              id="contact-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
            />

            <label htmlFor="contact-email">Email Address</label>
            <input
              id="contact-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
            />

            <label htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              type="text"
              placeholder="What is your message about?"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={150}
              required
            />

            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              placeholder="Write your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={3000}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Message →"}
            </button>

          </form>

          {submitted && (
            <p className="contact-success" role="status">
              Thank you! Your message has been sent successfully.
            </p>
          )}

          {error && (
            <p className="contact-error" role="alert">
              {error}
            </p>
          )}

        </div>

      </main>
    </div>
  );
}

export default Contact;
