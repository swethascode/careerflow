import { Link } from "react-router-dom";
import "./Navbar.css";


function Navbar() {
  return (
    <header className="navbar">
      <a className="navbar__brand" href="#top">
        <span className="navbar__logo">CF</span>
        <span>CareerFlow</span>
      </a>

      <nav className="navbar__links" aria-label="Main navigation">
        <a href="#features">Features</a>
        <a href="#solutions">Solutions</a>
        <a href="#features">Resources</a>
        <a href="#pricing">Pricing</a>
        <a href="#about">About</a>
      </nav>
      <Link to="/login" className="navbar__signin">
      Sign In</Link>

      <Link to="/signup" className="navbar__button">
  Get Started
</Link>
    </header>
  );
}

export default Navbar;