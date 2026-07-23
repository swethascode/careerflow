import "./Footer.css";

function Footer() {
  return (
    <footer id="about" className="footer">

      <div className="footer-top">

        <div className="footer-brand">
          <h2>CareerFlow</h2>
          <p>
            Your AI-powered companion for
            applications, resumes and interviews.
          </p>
        </div>

        <div className="footer-links">
          <h4>Quick Links</h4>
          <a href="#">Features</a>
          <a href="#">AI Coach</a>
          <a href="#">Pricing</a>
          <a href="#">Contact</a>
        </div>

        <div className="footer-links">
          <h4>Resources</h4>
          <a href="#">Resume Tips</a>
          <a href="#">Interview Prep</a>
          <a href="#">Career Guide</a>
        </div>

      </div>

      <div className="footer-bottom">
        © 2026 CareerFlow. All rights reserved.
      </div>

    </footer>
  );
}

export default Footer;