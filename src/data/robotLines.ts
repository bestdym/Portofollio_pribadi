import { siteProfile } from '../config/siteProfile';
import type { Project } from '../hooks/usePortfolioData';
import { experienceByYear } from './experienceData';
import { databases, languages } from './skills';

/** Semua ucapan robot. Ubah kalimatnya di sini. */
export const ROBOT_NAME = 'Bit';

export type GuideSection = 'experience' | 'awards' | 'blog' | 'projects' | 'skills' | 'contact';

export const GUIDE_SECTIONS: { id: GuideSection; label: string; hint: string }[] = [
  { id: 'experience', label: 'Experience', hint: 'Keep scrolling. I will climb down with you.' },
  { id: 'awards', label: 'Awards', hint: 'I polish this trophy every morning.' },
  { id: 'blog', label: 'Blog', hint: 'Click a post to open it. You can leave a comment too.' },
  { id: 'projects', label: 'Projects', hint: 'Drag the cards sideways to see more projects.' },
  { id: 'skills', label: 'Skills', hint: 'These are the tools Dimas builds with.' },
  { id: 'contact', label: 'Contact', hint: 'Write something here and I will carry it to Dimas.' },
];

export type NavSection = 'hero' | GuideSection;

export const NAV_SECTIONS: { id: NavSection; label: string }[] = [
  { id: 'hero', label: 'Home' },
  ...GUIDE_SECTIONS.map(({ id, label }) => ({ id, label })),
];

export const LINES = {
  hello: `Hi, I'm ${ROBOT_NAME}! Click me to ask about Dimas.`,
  /** Bergantian muncul selama robot belum disentuh */
  invites: [
    'Got a question about Dimas? Click me!',
    'Not sure where to start? Ask me.',
    'I can show you around. Just click me.',
    'You can pick me up too. Gently, please.',
  ],
  skipped: (label: string) => `Wait, you haven't read ${label} yet!`,
  takeMe: 'Take me there',
  menu: 'Where do you want to go?',
  menuDone: 'You have seen everything! Want another look?',
  ask: 'Or ask me something',
  back: 'Back',
  goTo: (label: string) => `Go to ${label}`,
  quiet: 'Stop talking',
  talk: 'Talk again',
  quietReply: 'Okay, I will be quiet.',
  talkReply: "Yay, I'm back!",
  held: 'Whoa, put me down!',
  landed: ['Phew.', 'Again!', 'My antenna is fine, thanks.'],
  busy: 'On my way...',
  sent: 'Delivered! Dimas has your message.',
  failed: 'That did not go through. Try again?',
};

export interface Question {
  ask: string;
  answer: string;
  goTo: GuideSection;
}

const list = (names: string[]) => new Intl.ListFormat('en').format(names);

/** Jawaban disusun dari data portofolio, jadi ikut berubah bersama datanya. */
export function buildQuestions(projects: Project[]): Question[] {
  const history = experienceByYear.flatMap((group) => group.items).reverse();
  const job = history.find((item) => item.type === 'Work' && item.period.endsWith('Present'));
  const awards = history.filter((item) => item.type === 'Award');
  const names = (items: { name: string }[]) => list(items.map((item) => item.name));

  const questions: Question[] = [
    {
      ask: 'What does Dimas do?',
      answer: `${siteProfile.bio}${job ? ` Currently at ${job.organization}.` : ''}`,
      goTo: 'experience',
    },
    {
      ask: 'Which tools does Dimas use?',
      answer: `${names(languages)}. For databases: ${names(databases)}.`,
      goTo: 'skills',
    },
  ];
  if (awards.length) {
    questions.push({
      ask: 'Any awards?',
      answer: awards.map((item) => `${item.role} (${item.period})`).join('\n'),
      goTo: 'awards',
    });
  }
  if (projects.length) {
    questions.push({
      ask: 'Which project should I see first?',
      answer: `Start with "${projects[0].title}".${
        projects.length > 1 ? ` There are ${projects.length} projects to look at.` : ''
      }`,
      goTo: 'projects',
    });
  }
  questions.push({
    ask: 'How do I contact Dimas?',
    answer: `Email ${siteProfile.socials.email.handle}, or fill in the form and I will carry your message over.`,
    goTo: 'contact',
  });
  return questions;
}
