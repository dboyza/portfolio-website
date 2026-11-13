import { ArrowUpRight, Terminal } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import TerminalWindow from '../components/TerminalWindow';
import { aboutParagraphs, profile } from '../data/portfolio';

const portraitSizes = '(max-width: 760px) calc(100vw - 48px), 420px';
const portraitSet = (extension: string) =>
  [480, 820, 1254]
    .map((width) => `/profile-portrait-${width}.${extension} ${width}w`)
    .join(', ');

// Every readout repeats a fact already stated on the profile.
const readouts = [
  ['Name', profile.name],
  ['Role', profile.title],
  ['Base', profile.location],
  ['Stack', profile.credentialLine],
];

const About = () => (
  <section id="about" className="section-rule about-section">
    <div className="wide-shell">
      <div className="about-grid">
        <div className="about-id reveal-on-scroll" data-reveal>
          <div className="about-portrait">
            <picture>
              <source
                type="image/avif"
                srcSet={portraitSet('avif')}
                sizes={portraitSizes}
              />
              <source
                type="image/webp"
                srcSet={portraitSet('webp')}
                sizes={portraitSizes}
              />
              <img
                src={profile.avatar}
                srcSet={portraitSet('jpg')}
                sizes={portraitSizes}
                alt={`${profile.name} profile portrait`}
                width="1254"
                height="1254"
                loading="lazy"
                decoding="async"
              />
            </picture>
            <span className="portrait-scan" aria-hidden="true" />
            <span className="portrait-caption">
              {profile.name}
              <ArrowUpRight size={17} />
            </span>
          </div>
          <dl className="about-readouts">
            {readouts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="about-copy">
          <SectionHeading title="About Me" />
          <div className="about-paragraphs reveal-on-scroll" data-reveal>
            {aboutParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
      <div id="terminal" className="about-terminal reveal-on-scroll" data-reveal>
        <h3 className="terminal-label">
          <Terminal size={16} aria-hidden="true" />
          Explore in terminal
        </h3>
        <TerminalWindow />
      </div>
    </div>
  </section>
);

export default About;
