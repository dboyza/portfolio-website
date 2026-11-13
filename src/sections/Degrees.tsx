import { GraduationCap } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import { degrees } from '../data/portfolio';

// "2019-2023" becomes one tick per year on the timeline.
const years = (timeframe: string) => {
  const [start, end] = timeframe.split('-').map(Number);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
};

const Degrees = () => (
  <section id="education" className="section-rule">
    <div className="wide-shell">
      <SectionHeading title="Education" />
      <div className="degree-list">
        {degrees.map((education) => (
          <article
            key={`${education.school}-${education.timeframe}`}
            className="panel degree reveal-on-scroll"
            data-reveal
            data-spotlight
          >
            <div className="degree-main">
              <GraduationCap
                size={28}
                strokeWidth={1.3}
                className="panel-icon"
                aria-hidden="true"
              />
              <h3 className="degree-school">{education.school}</h3>
              <div className="degree-programs">
                {education.programs.map((program) => (
                  <p key={program}>{program}</p>
                ))}
              </div>
              <p className="degree-copy">{education.description}</p>
            </div>
            <div className="degree-side">
              <p className="degree-timeframe">{education.timeframe}</p>
              <ol className="degree-timeline" aria-hidden="true">
                {years(education.timeframe).map((year) => (
                  <li key={year}>
                    <span>{year}</span>
                  </li>
                ))}
              </ol>
              <p className="hud-label degree-label">Academic Focus</p>
              <ul className="chip-list">
                {education.focusAreas.map((area) => (
                  <li key={area} className="chip">
                    {area}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default Degrees;
