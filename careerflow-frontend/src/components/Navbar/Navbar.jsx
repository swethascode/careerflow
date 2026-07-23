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

      <a href="#pricing" className="navbar__button">
        Get Started
      </a>
    </header>
  );
}

export default Navbar;