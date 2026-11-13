import Decode from './Decode';

type SectionHeadingProps = {
  title: string;
  eyebrow?: string;
};

const sectionNumbers: Record<string, string> = {
  About: '01 / THE PERSON',
  'About Me': '01 / THE PERSON',
  'Career Direction': '02 / THE DIRECTION',
  Projects: '03 / SELECTED EXPLORATIONS',
  Skills: '04 / THE TOOLKIT',
  Certifications: '05 / CREDENTIALS',
  Education: '06 / FOUNDATIONS',
};

const SectionHeading = ({ title, eyebrow }: SectionHeadingProps) => {
  const label = eyebrow ?? sectionNumbers[title];

  return (
    <div className="section-head reveal-on-scroll" data-reveal>
      {label && (
        <p className="section-eyebrow">
          <Decode text={label} />
        </p>
      )}
      <h2 className="section-heading">
        <Decode text={title} delay={140} />
      </h2>
    </div>
  );
};

export default SectionHeading;
