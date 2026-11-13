import { useEffect } from 'react';
import BackToTop from './components/BackToTop';
import BootSequence from './components/BootSequence';
import CommandPalette from './components/CommandPalette';
import Dock from './components/Dock';
import Footer from './components/Footer';
import ProjectDossier from './components/ProjectDossier';
import Toasts from './components/Toasts';
import { initPointerFx } from './lib/pointer-fx';
import About from './sections/About';
import CareerDirection from './sections/CareerDirection';
import Certifications from './sections/Certifications';
import Contact from './sections/Contact';
import Degrees from './sections/Degrees';
import Hero from './sections/Hero';
import Projects from './sections/Projects';
import Skills from './sections/Skills';

function App() {
  useEffect(() => initPointerFx(), []);

  useEffect(() => {
    const revealItems = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]'),
    );

    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -48px 0px', threshold: 0.04 },
    );

    revealItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="site-root">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <BootSequence />
      <Dock />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <About />
        <CareerDirection />
        <Projects />
        <Skills />
        <Certifications />
        <Degrees />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
      <CommandPalette />
      <ProjectDossier />
      <Toasts />
    </div>
  );
}

export default App;
