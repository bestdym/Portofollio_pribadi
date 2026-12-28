export type ExperienceType =
  | 'Work'
  | 'Internship'
  | 'Award'
  | 'Education';

export interface ExperienceItem {
  id: string;
  type: ExperienceType;
  role: string;
  organization: string;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export interface ExperienceYearGroup {
  year: string;
  subtitle: string;
  items: ExperienceItem[];
}

export interface Certificate {
  name: string;
  title: string;
  issuer: string;
  date: string;
}

export const certificates: Certificate[] = [
  {
    name: 'BNSP',
    title: 'Certificate of Competence in Technical Support',
    issuer: 'BNSP',
    date: 'Jul 2025',
  },
  {
    name: 'MTCNA',
    title: 'MikroTik Certified Network Associate',
    issuer: 'MikroTik Academy',
    date: 'Apr 2025',
  },
  {
    name: 'TOEIC 550',
    title: 'Test of English for International Communication',
    issuer: 'ETS',
    date: 'Mar 2025',
  },
];

export const experienceByYear: ExperienceYearGroup[] = [
  {
    year: '2024',
    subtitle: 'Internship, Provincial Award & Foundations',
    items: [
      {
        id: 'exp-2024-uny',
        type: 'Internship',
        role: 'IT Support Internship',
        organization: 'Faculty of Vocational Studies, UNY',
        period: 'Jul 2024 – Nov 2024',
        location: 'Yogyakarta, Indonesia',
        summary:
          'Built a web-based laboratory information system and maintained campus network infrastructure.',
        highlights: [
          'Developed SILAB (Laboratory Information System) using PHP & Bootstrap.',
          'Handled hardware, software, and LAN troubleshooting & installation.',
          'Configured network switches and campus CCTV systems.',
        ],
        tags: ['PHP', 'Bootstrap', 'Networking', 'LAN & CCTV'],
      },
      {
        id: 'exp-2024-lks',
        type: 'Award',
        role: '3rd Place — LKS IT Software Solution for Business',
        organization: 'Dinas Dikpora DIY (Provincial Level)',
        period: 'Mar 2024',
        location: 'DIY Province',
        summary:
          'Represented school at the provincial software competition by delivering a multiplatform room booking app.',
        highlights: [
          'Built a cross-platform room reservation app (Android, Web, Desktop) with Flutter.',
          'Implemented authentication, booking, schedule management, and notifications.',
          'Demonstrated and presented the complete application before judges.',
        ],
        tags: ['Flutter', 'Dart', 'Multiplatform', '3rd Place'],
      },
    ],
  },
  {
    year: '2025',
    subtitle: 'Full Stack Role, Certifications & Awards',
    items: [
      {
        id: 'exp-2025-wesclic',
        type: 'Work',
        role: 'Full Stack Developer',
        organization: 'PT. Wesclic Indonesia Neotech',
        period: 'Sep 2025 – Present',
        location: 'Yogyakarta, Indonesia',
        summary:
          'Developing production Laravel backend systems, RESTful APIs, and Web Admin Dashboards.',
        highlights: [
          'Engineered RESTful APIs, migrations, Eloquent ORM models, and middleware in Laravel.',
          'Designed relational database architectures in MySQL & PostgreSQL with query optimization.',
          'Built CRUD Web Admin Dashboards, Postman API tests, and Git team workflows.',
        ],
        tags: ['Laravel', 'REST API', 'MySQL', 'PostgreSQL'],
      },
      {
        id: 'exp-2025-infovolution',
        type: 'Award',
        role: '2nd Place — Web Programming INFOVOLUTION 17',
        organization: 'Faculty of Information Technology, UMBY',
        period: 'Dec 2025',
        location: 'Yogyakarta',
        summary:
          'Won 2nd place with WorkLab Insight, a national labor analytics & interactive job portal.',
        highlights: [
          'Built interactive wage trend & sector demographic charts using Chart.js.',
          'Implemented JSON-driven job search with keyword mapping & responsive UI.',
        ],
        tags: ['HTML/CSS', 'JavaScript', 'Chart.js', '2nd Place'],
      },
      {
        id: 'exp-2025-smk',
        type: 'Education',
        role: 'Computer & Network Engineering (TJKT)',
        organization: 'SMKN 2 Pengasih',
        period: 'Jul 2022 – May 2025',
        location: 'Yogyakarta, Indonesia',
        summary:
          'Graduated with strong foundations in mobile/backend software development and network administration.',
        highlights: [
          'Mobile apps with Flutter & Dart; backend web development with PHP & MySQL.',
          'MikroTik, Fiber Optic, Cisco Packet Tracer, and Debian Linux server setup.',
        ],
        tags: ['Flutter', 'PHP', 'MikroTik', 'Linux'],
      },
    ],
  },
  {
    year: '2026',
    subtitle: 'Production Systems, AI Integration & University',
    items: [
      {
        id: 'exp-2026-prod',
        type: 'Work',
        role: 'Backend & Full Stack — SUMU, HUWA & Zendo',
        organization: 'PT. Wesclic Indonesia Neotech',
        period: 'Oct 2025 – Present',
        location: 'Yogyakarta, Indonesia',
        summary:
          'Delivering scalable production APIs and frontend features across multiple live digital platforms.',
        highlights: [
          'SUMU (Serikat Usaha Muhammadiyah): Laravel REST API, MySQL indexing & TypeScript frontend.',
          'HUWA (Muslim Super Apps): PostgreSQL schema design, MVC API routing & reliability fixes.',
          'Zendo (On-demand Ojek Platform): Mobile & web API integration with query optimization.',
        ],
        tags: ['Laravel', 'TypeScript', 'PostgreSQL', 'MySQL'],
      },
      {
        id: 'exp-2026-umby',
        type: 'Education',
        role: 'B.Sc. in Informatics Engineering',
        organization: 'Universitas Mercu Buana Yogyakarta',
        period: 'Aug 2025 – Present',
        location: 'Yogyakarta, Indonesia',
        summary:
          'Advancing computer science fundamentals alongside active full-stack industry experience.',
        highlights: [
          'Algorithms & Data Structures (complexity analysis & C implementation).',
          'Web development with Laravel, PHP, MySQL database design, and Git workflows.',
        ],
        tags: ['Informatics', 'C & PHP', 'Laravel', 'MySQL'],
      },
    ],
  },
];
