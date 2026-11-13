import { ArrowUpRight } from 'lucide-react';
import LinkPreview from '../components/LinkPreview';
import SectionHeading from '../components/SectionHeading';
import { certifications } from '../data/portfolio';

const Certifications = () => (
  <section id="certifications" className="section-rule">
    <div className="wide-shell">
      <SectionHeading title="Certifications" />
      <div className="cert-grid">
        {certifications.map((certification, index) => (
          <div
            key={certification.name}
            className="reveal-on-scroll"
            data-reveal
            style={{ transitionDelay: `${index * 70}ms` }}
          >
            <article className="panel cert-card" data-tilt>
              <span className="cert-sheen" aria-hidden="true" />
              <div className="cert-badge">
                <img
                  src={certification.badge}
                  alt=""
                  width="112"
                  height="112"
                  loading="lazy"
                />
              </div>
              <h3 className="cert-name">{certification.name}</h3>
              <p className="cert-issuer">Issued by {certification.issuer}</p>
              <LinkPreview
                href={certification.href}
                className="cert-link"
                side="bottom"
                title={certification.name}
                detail={`Issued by ${certification.issuer}`}
                media={<img src={certification.badge} alt="" loading="lazy" />}
              >
                View Credential
                <ArrowUpRight size={15} aria-hidden="true" />
              </LinkPreview>
            </article>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Certifications;
