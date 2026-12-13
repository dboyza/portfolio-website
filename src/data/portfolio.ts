// Screenshot variants live in public/projects as <name>.avif, .webp, and .jpg.
export type Shot = {
  name: string;
  alt: string;
  width: number;
  height: number;
};

export type Project = {
  id: string;
  title: string;
  labType?: string;
  status?: string;
  description: string;
  details?: string[];
  image: string;
  imageAlt: string;
  shots: Shot[];
  links: {
    label: string;
    href: string;
  }[];
  stack: string[];
};

export type SkillGroup = {
  title: string;
  icon: string;
  summary?: string;
  items: string[];
};

export type Certification = {
  name: string;
  issuer: string;
  href: string;
  badge: string;
  icon: string;
};

export type Degree = {
  school: string;
  programs: string[];
  timeframe: string;
  description: string;
  focusAreas: string[];
};

export type CareerDirection = {
  lookingFor: string;
  currentlyBuilding: string[];
};

export const profile = {
  name: 'Dylan Boyza',
  greeting: "Hi, I'm",
  title: 'Software Engineer',
  location: 'Pennsylvania',
  credentialLine: 'MLOps, AWS, Kubernetes, Python, Terraform',
  focus: 'Loves technology',
  email: 'dboyza19@gmail.com',
  linkedinHref: 'https://www.linkedin.com/in/dboyza/',
  resumeHref: '/DYLAN_BOYZA_RESUME.pdf',
  avatar: '/profile-portrait-820.jpg',
};

export const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
];

export const aboutParagraphs = [
  "I'm a software engineer at JPMorganChase, where I work on model serving and an internal platform for AI agents.",
  'The work I enjoy most is the stuff underneath: platform engineering, cloud infrastructure, backend systems, and automation that makes shipping faster and safer.',
];

export const careerDirection: CareerDirection = {
  lookingFor:
    "Right now I'm learning MLOps on the job. Next, I want to go deeper on platform engineering and cloud infrastructure, especially automating production systems.",
  currentlyBuilding: [
    'MLOps',
    'Platform engineering',
    'Kubernetes',
    'Python automation',
    'Cloud infrastructure',
    'Observability',
  ],
};

export const projects: Project[] = [
  {
    id: 'pytuitor',
    title: 'Pytuitor',
    labType: 'Terminal Learning Tool',
    status: 'Release candidate',
    description:
      'An offline Python tutor that runs in your terminal. You learn by writing programs and fixing broken ones.',
    details: [
      '21 chapters, 75 lessons, and 12 projects, with checks, hints, and reference solutions along the way. Your progress stays on your machine.',
    ],
    image: '/project-pytuitor.svg',
    imageAlt: 'Pytuitor logo showing an open book with a terminal prompt',
    shots: [
      {
        name: 'pytuitor-learning',
        alt: 'Pytuitor in a terminal, with a Python lesson on the left and a Repair exercise editor and console on the right',
        width: 1606,
        height: 1046,
      },
    ],
    links: [
      { label: 'Repo', href: 'https://github.com/dboyza/pytuitor' },
    ],
    stack: ['Python', 'Textual', 'uv', 'pytest'],
  },
  {
    id: 'xpubshield',
    title: 'XpubShield',
    labType: 'Desktop Security Tool',
    status: 'v0.1.3',
    description:
      'A watch-only desktop app for looking over a Bitcoin wallet before you sign anything.',
    details: [
      'Check coins, fees, change, and partially signed transactions on macOS or Windows. It never stores private keys and never signs anything itself.',
    ],
    image: '/project-xpubshield.png',
    imageAlt: 'XpubShield logo showing an orange X inside a teal shield',
    shots: [
      {
        name: 'xpubshield-wallet',
        alt: 'XpubShield Wallet with its balance, last scan time, findings, and searchable coin table',
        width: 1144,
        height: 768,
      },
    ],
    links: [
      { label: 'Repo', href: 'https://github.com/dboyza/XpubShield' },
    ],
    stack: ['Rust', 'Tauri', 'React', 'TypeScript', 'SQLite'],
  },
];

export const skillGroups: SkillGroup[] = [
  {
    title: 'Cloud & Infrastructure',
    icon: 'cloud',
    summary: 'Infrastructure as code, so cloud and network setups can be rebuilt the same way every time.',
    items: ['AWS', 'Terraform', 'Ansible'],
  },
  {
    title: 'System Administration',
    icon: 'network',
    summary: 'Identity and access in a large enterprise network, plus DNS and getting Linux hosts to join Active Directory.',
    items: ['DNS', 'Load Balancing', 'Active Directory', 'Group Policy', 'SSSD', 'BeyondTrust'],
  },
  {
    title: 'DevOps & Automation',
    icon: 'settings',
    summary: 'Getting code from a commit to a release with fewer manual steps.',
    items: ['Jenkins', 'GitLab CI', 'Git', 'GitHub', 'GitLab', 'Jira'],
  },
  {
    title: 'Containers & Platform Engineering',
    icon: 'boxes',
    summary: 'Running services in containers and on Kubernetes, including the routing in front of them. VMs too.',
    items: ['Docker', 'Kubernetes', 'Helm', 'Ingress', 'Traefik', 'VMware', 'VirtualBox'],
  },
  {
    title: 'Monitoring, Logging & Security',
    icon: 'shield',
    summary: 'Knowing what happened and who did it, and keeping secrets out of the code.',
    items: ['ELK Stack', 'CloudWatch', 'CloudTrail', 'HashiCorp Vault'],
  },
  {
    title: 'Databases & Data',
    icon: 'database',
    summary: 'The relational and cloud databases that backend services sit on.',
    items: ['PostgreSQL', 'MySQL', 'Oracle SQL', 'DynamoDB', 'SQL'],
  },
  {
    title: 'Systems & Scripting',
    icon: 'server',
    summary: 'Scripts for the repetitive parts of running Linux and Windows machines.',
    items: [
      'Linux',
      'RHEL',
      'Python',
      'Bash',
      'PowerShell',
      'Groovy',
      'YAML',
    ],
  },
];

export const coreStack = ['AWS', 'Kubernetes', 'Docker', 'Terraform', 'Jenkins', 'Linux', 'Python'];

export const certifications: Certification[] = [
  {
    name: 'Claude Certified Architect - Foundations',
    issuer: 'Anthropic',
    href: 'https://www.credly.com/badges/c035bd51-4318-4e9e-b1b0-a95cb32e3ef1/public_url',
    badge: '/badge-claude-certified-architect-foundations.png',
    icon: 'anthropic',
  },
  {
    name: 'Claude Certified Architect - Professional',
    issuer: 'Anthropic',
    href: 'https://www.credly.com/badges/221f28a2-cfcf-4bad-8b47-b424f5a95a69/public_url',
    badge: '/badge-claude-certified-architect-professional.png',
    icon: 'anthropic',
  },
  {
    name: 'AWS Certified Solutions Architect - Associate',
    issuer: 'Amazon Web Services',
    href: 'https://cp.certmetrics.com/amazon/en/public/verify/credential/aff76c7b9f634d7ca27f8aa5b4c3a868',
    badge: '/badge-aws-solutions-architect-associate.png',
    icon: 'aws',
  },
  {
    name: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    href: 'https://cp.certmetrics.com/amazon/en/public/verify/credential/77c63a01f5b9423da3607bd5a0db8270',
    badge: '/badge-aws-cloud-practitioner.png',
    icon: 'aws',
  },
  {
    name: 'HashiCorp Certified: Terraform Associate (004)',
    issuer: 'HashiCorp',
    href: 'https://www.credly.com/badges/f740cfc2-7246-4752-9875-07c8fb841e05/public_url',
    badge: '/badge-terraform-associate-004.png',
    icon: 'terraform',
  },
  {
    name: 'Security+',
    issuer: 'CompTIA',
    href: 'https://cp.certmetrics.com/CompTIA/en/public/verify/credential/22FVXVFQ8E1ECZYJ',
    badge: '/badge-comptia-security-plus.png',
    icon: 'security',
  },
];

export const degrees: Degree[] = [
  {
    school: 'Penn State',
    programs: ['B.S. Computer Science, Major', 'Cybersecurity, Minor'],
    timeframe: '2019-2023',
    description: 'Four years of computer science, with a cybersecurity minor on the side.',
    focusAreas: [
      'Software Development',
      'Data Structures & Algorithms',
      'Computer Architecture',
      'Networking',
      'Cryptography',
      'Computer Security',
    ],
  },
];

export const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/dboyza' },
  { label: 'LinkedIn', href: profile.linkedinHref },
  { label: 'Resume', href: profile.resumeHref },
  { label: 'Email', href: `mailto:${profile.email}` },
];
