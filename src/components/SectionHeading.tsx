import Decode from './Decode';

type SectionHeadingProps = {
  title: string;
  eyebrow?: string;
};

const sectionNumbers: Record<string, string> = {
  About: '01 / WHO I AM',
  'About Me': '01 / WHO I AM',
  'Career Direction': "02 / WHAT'S NEXT",
  Projects: '03 / SIDE PROJECTS',
  Skills: '04 / WHAT I USE',
  Certifications: '05 / CREDENTIALS',
  Education: '06 / SCHOOL',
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
