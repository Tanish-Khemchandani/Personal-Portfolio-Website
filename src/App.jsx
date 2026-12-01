import { useEffect, useState } from "react";
import EntryGate from "./components/EntryGate";
import Splash from "./components/Splash";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Certifications from "./components/Certifications";
import Education from "./components/Education";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import BlackHoleBackground from "./components/BlackHoleBackground";
import useSmoothScroll from "./useSmoothScroll";

function App() {
  const [entered, setEntered] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [heroReady, setHeroReady] = useState(false);

  // Smooth scrolling starts with the site itself, i.e. once the splash is gone.
  useSmoothScroll(heroReady);

  useEffect(() => {
    if (!entered) return;
    document.body.classList.add("no-scroll");
    const splashTimer = setTimeout(() => {
      document.body.classList.remove("no-scroll");
      setShowSplash(false);
      setHeroReady(true);
    }, 3050);
    return () => clearTimeout(splashTimer);
  }, [entered]);

  if (!entered) {
    return (
      <EntryGate
        onEnter={() => {
          setShowSplash(true);
          setEntered(true);
        }}
      />
    );
  }

  return (
    <>
      {showSplash && <Splash />}
      <BlackHoleBackground
        centre={{ voidX: 50, voidY: 50, voidRadius: 50 }}
        colors={["#C90000"]}
        outerRadius={64}
        particleSize={1}
        orbitSpeed={1}
        tilt={11}
        tiltSideway={161}
      />
      <Navbar />
      <Hero ready={heroReady} />
      <About />
      <Experience />
      <Skills />
      <Projects />
      <Certifications />
      <Education />
      <Contact />
      <Footer />
    </>
  );
}

export default App;
