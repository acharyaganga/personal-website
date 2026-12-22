import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import useLocalStorage from './hooks/useLocalStorage';
import ScrollToTop from './components/ScrollToTop';
import './index.css';

// Loaded only on /family, so portfolio visitors never download it.
const FamilyPage = lazy(() => import('./family/FamilyPage'));

function ScrollToSection() {
  const location = useLocation();

  useEffect(() => {
    const section = location.pathname.slice(1) || 'hero';
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location]);

  return null;
}

function Portfolio({ theme, toggleTheme }) {
  return (
    <>
      <Navbar currentTheme={theme} toggleTheme={toggleTheme} />
      <ScrollToSection />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <ScrollToTop />
    </>
  );
}

export default function App() {
  const [theme, setTheme] = useLocalStorage('theme', 'auto');

  const cycleTheme = () =>
    setTheme((prev) => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'light';

      // If prev === 'auto', choose the opposite of the system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'light' : 'dark';
    });

  return (
    <MotionConfig reducedMotion="user">
    <Router>
      <Routes>
        <Route
          path="/family"
          element={
            <Suspense fallback={null}>
              <FamilyPage toggleTheme={cycleTheme} />
            </Suspense>
          }
        />
        <Route path="*" element={<Portfolio theme={theme} toggleTheme={cycleTheme} />} />
      </Routes>
    </Router>
    </MotionConfig>
  );
}