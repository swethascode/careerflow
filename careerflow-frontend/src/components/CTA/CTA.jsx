import { Link } from "react-router-dom";
import "./CTA.css";

function CTA() {
  return (
    <section className="cta" id="pricing">
      <div>
        <h2>Ready to take control of your career?</h2>
        <p>
          Join thousands of professionals who are building their future with
          CareerFlow.
        </p>
      </div>

      <Link to="/signup" className="cta-button">
  Get Started for Free
  <span aria-hidden="true">→</span>
</Link>
    </section>
  );
}

export default CTA;