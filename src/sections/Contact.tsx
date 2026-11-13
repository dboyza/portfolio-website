import {
  ArrowUpRight,
  Briefcase,
  Code2,
  Copy,
  FileText,
  Mail,
} from 'lucide-react';
import Decode from '../components/Decode';
import Globe from '../components/Globe';
import LinkPreview from '../components/LinkPreview';
import Tip from '../components/Tip';
import { profile, socialLinks } from '../data/portfolio';
import { copyEmail } from '../lib/actions';

const socialIcons = {
  GitHub: Code2,
  LinkedIn: Briefcase,
  Resume: FileText,
  Email: Mail,
};

const Contact = () => (
  <section id="contact" className="section-rule contact">
    <div className="content-shell contact-copy reveal-on-scroll" data-reveal>
      <p className="section-eyebrow">
        <Decode text="07 / START A CONVERSATION" />
      </p>
      <h2 className="contact-title">
        <Decode text="Let's Connect" delay={140} />
      </h2>
      <div className="contact-email">
        <a href={`mailto:${profile.email}`}>
          {profile.email}
          <ArrowUpRight size={22} aria-hidden="true" />
        </a>
        <Tip label="Copy email address">
          <button
            type="button"
            className="icon-button"
            aria-label="Copy email address"
            onClick={() => void copyEmail()}
          >
            <Copy size={17} aria-hidden="true" />
          </button>
        </Tip>
      </div>
      <div className="contact-links">
        {socialLinks.map((link) => {
          const Icon =
            socialIcons[link.label as keyof typeof socialIcons] ?? ArrowUpRight;
          return (
            <LinkPreview
              key={link.label}
              href={link.href}
              download={
                link.label === 'Resume' ? 'DYLAN_BOYZA_RESUME.pdf' : undefined
              }
              className="button button-secondary"
              title={link.label}
              detail={profile.name}
            >
              <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
              {link.label}
            </LinkPreview>
          );
        })}
      </div>
    </div>
    <Globe />
  </section>
);

export default Contact;
