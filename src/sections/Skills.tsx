import {
  Boxes,
  Cloud,
  Code2,
  Database,
  Network,
  Server,
  Settings,
  Shield,
  type LucideIcon,
} from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import SkillLogo from '../components/SkillLogo';
import { coreStack, skillGroups } from '../data/portfolio';

const iconMap: Record<string, LucideIcon> = {
  cloud: Cloud,
  settings: Settings,
  boxes: Boxes,
  database: Database,
  network: Network,
  server: Server,
  shield: Shield,
};

const CoreRow = ({ hidden = false }: { hidden?: boolean }) => (
  <ul aria-hidden={hidden || undefined}>
    {coreStack.map((skill) => (
      <li key={skill}>
        <SkillLogo skill={skill} size={30} />
        {skill}
      </li>
    ))}
  </ul>
);

const Skills = () => (
  <section id="skills" className="section-rule">
    <div className="wide-shell">
      <SectionHeading title="Skills" />
    </div>
    <div className="core-stack reveal-on-scroll" data-reveal>
      <p className="hud-label core-stack-label">
        <span className="led" aria-hidden="true" />
        Core Stack
      </p>
      <div className="core-stack-track">
        <CoreRow />
        <CoreRow hidden />
        <CoreRow hidden />
        <CoreRow hidden />
      </div>
    </div>
    <div className="wide-shell">
      <div className="skill-grid">
        {skillGroups.map((group, index) => {
          const Icon = iconMap[group.icon] ?? Code2;
          return (
            <section
              key={group.title}
              className="panel skill-rack reveal-on-scroll"
              data-reveal
              data-spotlight
              style={{ transitionDelay: `${(index % 3) * 70}ms` }}
            >
              <header className="panel-head">
                <span className="rack-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="panel-title">{group.title}</h3>
                <Icon
                  size={20}
                  strokeWidth={1.4}
                  className="panel-icon"
                  aria-hidden="true"
                />
              </header>
              {group.summary && (
                <p className="rack-summary">{group.summary}</p>
              )}
              <ul className="skill-tiles">
                {group.items.map((skill) => (
                  <li key={`${group.title}-${skill}`}>
                    <SkillLogo skill={skill} size={18} />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  </section>
);

export default Skills;
