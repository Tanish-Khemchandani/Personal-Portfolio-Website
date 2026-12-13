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
import FluidFieldBackground from "./components/FluidFieldBackground";
import useSmoothScroll from "./useSmoothScroll";

function App() {
  const [entered, setEntered] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [heroReady, setHeroReady] = useState(false);

  // Smooth scrolling is on from the moment the visitor enters, not only after
  // the splash clears — the wheel is damped before the first section is even
  // reachable, so there is no switch mid-page.
  useSmoothScroll(entered);

  useEffect(() => {
    if (!entered) return;
    document.body.classList.add("no-scroll");
    const splashTimer = setTimeout(() => {
      document.body.classList.remove("no-scroll");
      setShowSplash(false);
      setHeroReady(true);
    }, 2050);
    return () => clearTimeout(splashTimer);
  }, [entered]);

  return (
    <>
      {/* One field instance for both states. It used to mount with the site, so
          its shader compile and first draw landed on the same frame as the whole
          page mounting — a visible hitch the moment the page appeared. Mounted
          here it is behind the gate, out of sight, and warm before the visitor
          clicks. */}
      <FluidFieldBackground />

      {!entered ? (
        <EntryGate
          onEnter={() => {
            setShowSplash(true);
            setEntered(true);
          }}
        />
      ) : (
        <>
          {showSplash && <Splash />}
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
      )}
    </>
  );
}

export default App;
