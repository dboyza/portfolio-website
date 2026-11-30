import { Compass, Wrench } from 'lucide-react';
import type { CSSProperties } from 'react';
import SectionHeading from '../components/SectionHeading';
import { careerDirection } from '../data/portfolio';

const CareerDirection = () => (
  <section id="career-direction" className="section-rule">
    <div className="wide-shell">
      <SectionHeading title="Career Direction" />
      <div className="career-grid">
        <article
          className="panel career-heading-panel reveal-on-scroll"
          data-reveal
          data-spotlight
        >
          <div className="radar" aria-hidden="true">
            <span className="radar-sweep" />
          </div>
          <Compass
            size={24}
            strokeWidth={1.4}
            className="panel-icon"
            aria-hidden="true"
          />
          <h3 className="panel-title">Where I'm headed</h3>
          <p className="career-statement">{careerDirection.lookingFor}</p>
        </article>
        <article
          className="panel reveal-on-scroll"
          data-reveal
          data-spotlight
          style={{ transitionDelay: '90ms' }}
        >
          <header className="panel-head">
            <h3 className="panel-title">What I'm getting better at</h3>
            <Wrench
              size={20}
              strokeWidth={1.4}
              className="panel-icon"
              aria-hidden="true"
            />
          </header>
          <ol className="process-list">
            {careerDirection.currentlyBuilding.map((item, index) => (
              <li key={item} style={{ '--i': index } as CSSProperties}>
                <span className="process-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="process-name">{item}</span>
                <span className="process-trace" aria-hidden="true" />
                <span className="led" aria-hidden="true" />
              </li>
            ))}
          </ol>
        </article>
      </div>
    </div>
  </section>
);

export default CareerDirection;
