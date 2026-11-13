import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import { ExternalLink, X } from 'lucide-react';
import { useState } from 'react';
import type { Project } from '../data/portfolio';
import { projectDialog } from '../lib/overlays';
import Shot from './Shot';

const Dossier = ({ project }: { project: Project }) => {
  const [shotIndex, setShotIndex] = useState(0);
  const shot = project.shots[shotIndex];

  return (
    <>
      <div className="dossier-bar">
        <p className="hud-label">
          <span className="led" aria-hidden="true" />
          {project.labType}
          {project.status && <span> / {project.status}</span>}
        </p>
        <DialogClose className="icon-button" aria-label="Close project">
          <X size={18} aria-hidden="true" />
        </DialogClose>
      </div>
      <div className="dossier-body">
        <div className="dossier-gallery">
          <div className="dossier-stage" data-portrait={shot.height > shot.width || undefined}>
            <Shot key={shot.name} shot={shot} eager />
          </div>
          {project.shots.length > 1 && (
            <div className="dossier-thumbs" role="group" aria-label="Screenshots">
              {project.shots.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={index === shotIndex}
                  aria-label={`Show screenshot ${index + 1} of ${project.shots.length}`}
                  onClick={() => setShotIndex(index)}
                >
                  <img
                    src={`/projects/${item.name}.jpg`}
                    alt=""
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="dossier-info">
          <img
            src={project.image}
            alt={project.imageAlt}
            className="dossier-logo"
            width="56"
            height="56"
          />
          <DialogTitle className="dossier-title">{project.title}</DialogTitle>
          <DialogDescription className="dossier-copy">
            {project.description}
          </DialogDescription>
          {project.details?.map((detail) => (
            <p key={detail} className="dossier-copy">
              {detail}
            </p>
          ))}
          <p className="hud-label dossier-label">Stack</p>
          <ul className="chip-list">
            {project.stack.map((tool) => (
              <li key={tool} className="chip">
                {tool}
              </li>
            ))}
          </ul>
          <div className="dossier-links">
            {project.links.map((link) => (
              <a key={link.label} href={link.href} className="button button-primary">
                {link.label}
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

// One dialog serves every project; triggers pass the project as payload.
const ProjectDossier = () => (
  <Dialog controller={projectDialog}>
    <DialogBackdrop className="overlay-backdrop" />
    <DialogContent<Project> className="dossier" initialFocus="content">
      {(state) =>
        state.payload ? (
          <Dossier key={state.payload.id} project={state.payload} />
        ) : null
      }
    </DialogContent>
  </Dialog>
);

export default ProjectDossier;
