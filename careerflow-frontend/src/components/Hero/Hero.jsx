import {Link} from "react-router-dom";
import Dashboard from "../Dashboard/Dashboard";
import "./Hero.css";


function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__content">
        <div className="hero__badge">
          <span>✦</span>
          AI-POWERED CAREER SUCCESS
        </div>

        <h1 className="hero__title">
          Plan Smarter.
          <br />
          Apply Better.
          <br />
          <span>Achieve More.</span>
        </h1>

        <p className="hero__description">
          CareerFlow is your all-in-one career companion that helps you stay
          organized, prepared, and ahead of every opportunity.
        </p>

        <div className="hero__buttons">
          <Link to="/signup" className="hero__primary">
  Get Started Free
  <span aria-hidden="true">→</span>
</Link>

          <button className="hero__secondary">
            Watch Demo <span>▶</span>
          </button>
        </div>

        <div className="hero__trust">
          <div className="hero__avatars">
            <span>👤</span>
            <span>👤</span>
            <span>👤</span>
          </div>

          <p>Trusted by 10,000+ ambitious professionals</p>
        </div>
      </div>

      <Dashboard />
    </section>
  );
}

export default Hero;