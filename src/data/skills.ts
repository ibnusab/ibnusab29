export type SkillCategory = 'Frontend' | 'Backend' | 'Mobile' | 'Database' | 'Workflow';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  accent: string;
}

export const SKILLS: SkillItem[] = [
  {
    id: 'html',
    name: 'HTML',
    category: 'Frontend',
    description: 'Semantic document architecture, accessible landmarks, and structured web foundations.',
    accent: '#68BFFF',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Frontend',
    description: 'Responsive grid systems, fluid typography, custom properties, and refined motion.',
    accent: '#378BFF',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    description: 'Interactive client logic, asynchronous data flows, and modular browser applications.',
    accent: '#68BFFF',
  },
  {
    id: 'php',
    name: 'PHP',
    category: 'Backend',
    description: 'Server-side business logic, authentication flows, and structured web service endpoints.',
    accent: '#378BFF',
  },
  {
    id: 'laravel',
    name: 'Laravel',
    category: 'Backend',
    description: 'MVC architecture, Eloquent data modeling, blade templates, and clean web applications.',
    accent: '#68BFFF',
  },
  {
    id: 'flutter',
    name: 'Flutter',
    category: 'Mobile',
    description: 'Cross-platform mobile UI systems built with smooth declarative widget composition.',
    accent: '#378BFF',
  },
  {
    id: 'dart',
    name: 'Dart',
    category: 'Mobile',
    description: 'Type-safe application state, clean async streams, and reactive mobile architecture.',
    accent: '#68BFFF',
  },
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'Database',
    description: 'Normalized relational schemas, indexed queries, and transactional data integrity.',
    accent: '#378BFF',
  },
  {
    id: 'git-github',
    name: 'Git & GitHub',
    category: 'Workflow',
    description: 'Branch-based version control, collaborative code reviews, and release history.',
    accent: '#68BFFF',
  },
];
