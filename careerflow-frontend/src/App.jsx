import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import TrustedBar from "./components/TrustedBar/TrustedBar";
import Features from "./components/Features/Features";
import StatsBar from "./components/StatsBar/StatsBar";
import AICoach from "./components/AICoach/AICoach";
import CTA from "./components/CTA/CTA";
import Footer from "./components/Footer/Footer";
import "./App.css";

function App() {
  return (
    <div className="app">
      <Navbar />

      <main>
        <Hero />
        <TrustedBar />
        <Features />
        <StatsBar />
        <AICoach />
        <CTA />
      </main>

      <Footer />
    </div>
  );
}

export default App;