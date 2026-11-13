import { DialogTrigger } from '@ui-sdk/react/dialog';
import { ExternalLink, Maximize2 } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import LinkPreview from '../components/LinkPreview';
import SectionHeading from '../components/SectionHeading';
import Shot from '../components/Shot';
import { projects } from '../data/portfolio';
import { PINNED_PROJECTS_QUERY } from '../lib/motion';
import { projectDialog } from '../lib/overlays';

const number = (index: number) => String(index + 1).padStart(2, '0');

// On large screens the section pins and scrolling steps through projects.
// Elsewhere, and for reduced motion, every project is a card in normal flow.
const Projects = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      const progress =
        distance > 0 ? Math.min(1, Math.max(0, -rect.top / distance)) : 0;
      section.style.setProperty('--progress', progress.toFixed(4));
      setActive(
        Math.min(projects.length - 1, Math.floor(progress * projects.length)),
      );
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Jump to the middle of a project's stretch of the pinned scroll.
  const show = (index: number, behavior: ScrollBehavior = 'smooth') => {
    const section = sectionRef.current;
    if (!section || !window.matchMedia(PINNED_PROJECTS_QUERY).matches) return;
    const distance = section.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: section.offsetTop + ((index + 0.5) / projects.length) * distance,
      behavior,
    });
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="section-rule projects"
      aria-label="Projects"
      style={{ '--count': projects.length } as CSSProperties}
    >
      <div className="projects-stage">
        <div className="wide-shell projects-frame">
          <div className="projects-top">
            <SectionHeading title="Projects" />
            <p className="projects-counter" aria-hidden="true">
              <span>{number(active)}</span> / {number(projects.length - 1)}
            </p>
          </div>
          <div className="projects-body">
            <ol className="projects-index">
              {projects.map((project, index) => (
                <li key={project.id}>
                  <button
                    type="button"
                    aria-current={index === active ? 'true' : undefined}
                    onClick={() => show(index)}
                  >
                    <span aria-hidden="true">{number(index)}</span>
                    {project.title}
                  </button>
                </li>
              ))}
              <li className="projects-progress" aria-hidden="true" />
            </ol>
            <div className="projects-deck">
              {projects.map((project, index) => (
                <article
                  key={project.id}
                  className="project-slide"
                  data-pos={
                    index === active
                      ? 'active'
                      : index < active
                        ? 'before'
                        : 'after'
                  }
                  onFocus={() => {
                    if (index !== active) show(index, 'auto');
                  }}
                >
                  <div className="project-shot panel">
                    <div className="project-shot-bar" aria-hidden="true">
                      <span className="led" />
                      {project.id}
                    </div>
                    <Shot shot={project.shots[0]} />
                  </div>
                  <div className="project-info">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      className="project-logo"
                      width="52"
                      height="52"
                      loading="lazy"
                    />
                    {(project.labType || project.status) && (
                      <p className="project-meta hud-label">
                        {project.labType && <span>{project.labType}</span>}
                        {project.status && (
                          <span className="project-status">
                            <span className="led" aria-hidden="true" />
                            {project.status}
                          </span>
                        )}
                      </p>
                    )}
                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-copy">{project.description}</p>
                    {project.details?.map((detail) => (
                      <p key={detail} className="project-copy">
                        {detail}
                      </p>
                    ))}
                    <ul className="chip-list" aria-label="Stack">
                      {project.stack.map((tool) => (
                        <li key={tool} className="chip">
                          {tool}
                        </li>
                      ))}
                    </ul>
                    <div className="project-actions">
                      <DialogTrigger
                        controller={projectDialog}
                        payload={project}
                        className="button button-primary"
                      >
                        Open dossier
                        <Maximize2 size={14} aria-hidden="true" />
                      </DialogTrigger>
                      {project.links.map((link) => (
                        <LinkPreview
                          key={link.label}
                          href={link.href}
                          className="button button-secondary"
                          title={project.title}
                          detail={project.stack.join(' · ')}
                        >
                          {link.label}
                          <ExternalLink size={13} aria-hidden="true" />
                        </LinkPreview>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
