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
        <a href="#resources">Resources</a>
        <a href="#pricing">Pricing</a>
        <a href="#about">About</a>
      </nav>

      <button className="navbar__button">Get Started</button>
    </header>
  );
}

export default Navbar;