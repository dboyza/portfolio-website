import {
  ArrowDown,
  ArrowUpRight,
  Download,
  Mail,
  MapPin,
  Pause,
  Play,
} from 'lucide-react';
import { useState } from 'react';
import AnimatedBackground from '../components/AnimatedBackground';
import Decode from '../components/Decode';
import HeroHud from '../components/HeroHud';
import Tip from '../components/Tip';
import { profile } from '../data/portfolio';

const heroSignals = ['MLOps', 'AI/ML Platforms', 'Cloud Infrastructure'];

const Hero = () => {
  const [paused, setPaused] = useState(false);
  const [firstName, ...lastName] = profile.name.split(' ');
  const toggleLabel = paused
    ? 'Resume background animation'
    : 'Pause background animation';

  return (
    <section
      id="home"
      className="hero"
      tabIndex={-1}
      onPointerDown={(event) => {
        // Dragging across the contours should not start a selection in nearby
        // copy. Text and controls keep their native behavior; touch can scroll.
        if (
          event.pointerType === 'mouse' &&
          event.target === event.currentTarget
        ) {
          event.preventDefault();
        }
      }}
    >
      <AnimatedBackground paused={paused} />
      <div className="hero-shade" aria-hidden="true" />
      <HeroHud />
      <div className="wide-shell hero-layout">
        <div className="hero-copy">
          <p className="hero-greeting">{profile.greeting}</p>
          <h1 className="hero-title">
            <Decode text={firstName} delay={120} />{' '}
            <span className="hero-title-last">
              <Decode text={lastName.join(' ')} delay={320} />
            </span>
          </h1>
          <p className="hero-role">a software engineer at JPMorganChase</p>
          <div className="hero-signals" aria-label="Focus areas">
            {heroSignals.map((signal) => (
              <span key={signal}>{signal}</span>
            ))}
          </div>
          <div className="hero-actions">
            <a
              href={profile.linkedinHref}
              className="button button-primary"
              data-magnetic
            >
              Connect with Me! <ArrowUpRight size={17} />
            </a>
            <a
              href={profile.resumeHref}
              download="DYLAN_BOYZA_RESUME.pdf"
              className="button button-secondary"
              data-magnetic
            >
              Download Resume <Download size={16} />
            </a>
            <a href={`mailto:${profile.email}`} className="hero-email">
              Email Me! <Mail size={16} />
            </a>
          </div>
        </div>
        <div className="hero-bottom">
          <div className="hero-metadata">
            <span>
              <MapPin size={14} />
              {profile.location}
            </span>
            <span>{profile.credentialLine}</span>
            <span>{profile.focus}</span>
          </div>
          <div className="hero-bottom-actions">
            <a href="#about" className="explore-link">
              Explore <ArrowDown size={15} />
            </a>
            <Tip label={toggleLabel} side="left">
              <button
                type="button"
                className="animation-toggle"
                onClick={() => setPaused((value) => !value)}
                aria-pressed={paused}
                aria-label={toggleLabel}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            </Tip>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
