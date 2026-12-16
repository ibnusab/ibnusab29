import type {
  BlueprintPreviewLayout,
  BlueprintVariant,
} from '../components/ProjectBlueprint';

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  year: string;
  summary: string;
  fullDescription: string;
  highlights: string[];
  techStack: string[];
  blueprint: BlueprintVariant;
  previewImage?: string;
  secondaryPreviewImage?: string;
  previewLayout?: BlueprintPreviewLayout;
  liveUrl: string | null;
  liveLabel?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'martabak-sigma',
    name: 'Martabak Sigma',
    category: 'Web UMKM',
    year: '2026',
    summary:
      'Online ordering and small business management website with a menu catalog and order summary.',
    fullDescription:
      'Martabak Sigma is a simple web application built to help manage customer orders and daily small business operations online, featuring a menu list, order form, and MySQL database storage.',
    highlights: [
      'Responsive menu catalog built with Bootstrap 5',
      'Online customer ordering flow and transaction recording',
      'Menu and order management using PHP and MySQL',
    ],
    techStack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Bootstrap 5'],
    blueprint: 'web-martabak',
    previewImage: '/assets/aistudio/image_c358541f.png',
    liveUrl: 'https://martabaksigma.xo.je/',
    liveLabel: 'Open Website',
  },
  {
    id: 'coffe-sigma',
    name: 'Coffe Sigma',
    category: 'Web UMKM',
    year: '2026',
    summary:
      'Online coffee shop ordering and small business management website with a clean responsive layout.',
    fullDescription:
      'Coffe Sigma is designed to make drink ordering and small coffee shop sales tracking easier on the web using Bootstrap 5, JavaScript, PHP, and a MySQL database.',
    highlights: [
      'Responsive drink menu and quick online order page',
      'Product category organization and customer order tracking',
      'PHP backend connected to a relational MySQL database',
    ],
    techStack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Bootstrap 5'],
    blueprint: 'web-coffe',
    previewImage: '/assets/aistudio/image_3c01ec44.png',
    liveUrl: 'https://coffe-sigma.gt.tc/',
    liveLabel: 'Open Website',
  },
  {
    id: 'geprek-sigma',
    name: 'Geprek Sigma',
    category: 'Web UMKM',
    year: '2026',
    summary:
      'Online food ordering and small business management system for tracking daily menu sales.',
    fullDescription:
      'Geprek Sigma is an online food ordering website that helps record daily orders and manage menu items simply using HTML, CSS, JavaScript, PHP, MySQL, and Bootstrap 5.',
    highlights: [
      'Meal package selection and online order submission',
      'Interactive form validation using JavaScript and Bootstrap 5',
      'Order history and menu data stored in MySQL',
    ],
    techStack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Bootstrap 5'],
    blueprint: 'web-geprek',
    previewImage: '/assets/aistudio/image_10c129e6.png',
    liveUrl: 'https://geprek-sigma.gt.tc/',
    liveLabel: 'Open Website',
  },
  {
    id: 'my-restaurant',
    name: 'My Restaurant',
    category: 'Mobile App',
    year: '2025',
    summary:
      'Mobile restaurant ordering application built with Dart and Flutter using a Supabase database.',
    fullDescription:
      'My Restaurant is an Android mobile app built with Flutter and Dart, connected to a Supabase cloud database to display restaurant menus and manage order data smoothly.',
    highlights: [
      'Mobile user interface built with Flutter and Dart',
      'Menu and data synced with a Supabase database',
      'Installable Android APK available via Google Drive',
    ],
    techStack: ['Dart', 'Flutter', 'Supabase'],
    blueprint: 'mobile-restaurant',
    previewImage: '/assets/aistudio/Screenshot_20261216_170636_928b2e07.jpg',
    previewLayout: 'portrait',
    liveUrl:
      'https://drive.google.com/file/d/10N7cU4QMs0FwKAwiEt3hJrbFZUfcqkna/view?usp=drive_link',
    liveLabel: 'Download APK (Google Drive)',
  },
  {
    id: 'sim-mahasiswa-desktop',
    name: 'Student Management Information System',
    category: 'Desktop App',
    year: '2025',
    summary:
      'Desktop application for managing student data developed using Visual Studio Community 2022.',
    fullDescription:
      'A Windows desktop application created with Visual Studio Community 2022 to store, search, edit, and organize student administration records locally.',
    highlights: [
      'Input, edit, and search forms for student records',
      'Built inside Visual Studio Community 2022',
      'Clean desktop form and data table layout',
    ],
    techStack: ['Visual Studio Community 2022', 'Desktop App'],
    blueprint: 'desktop-mahasiswa',
    previewImage: '/assets/aistudio/image_c39c5752.png',
    previewLayout: 'desktop-contain',
    liveUrl: null,
  },
  {
    id: 'sistem-informasi-karyawan',
    name: 'Employee Information System',
    category: 'Web System',
    year: '2025',
    summary:
      'Online employee management web system for storing staff profiles, roles, and administration data.',
    fullDescription:
      'An online Employee Information System built with HTML, CSS, JavaScript, PHP, MySQL, and Bootstrap 5 to record and update staff details in one place.',
    highlights: [
      'Online management for employee profiles, roles, and departments',
      'Responsive web dashboard built with Bootstrap 5',
      'Full create, read, update, and delete operations with MySQL',
    ],
    techStack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Bootstrap 5'],
    blueprint: 'web-karyawan',
    previewImage: '/assets/aistudio/image_780128b3.png',
    secondaryPreviewImage: '/assets/aistudio/image_7966d4c0.png',
    liveUrl: 'https://simkaryawan.rf.gd/',
    liveLabel: 'Open Website',
  },
  {
    id: 'toko-buku-5-cabang',
    name: 'Bookstore Sales System (5 Branches)',
    category: 'Desktop Java',
    year: '2025',
    summary:
      'Multi-branch bookstore sales management app for 5 branches using Java, JForm, JTable, NetBeans, XAMPP, and MySQL.',
    fullDescription:
      'A Java desktop application developed with NetBeans and XAMPP to manage book sales across 5 different store branches using Java Swing JForms, JTables, and a MySQL database.',
    highlights: [
      'Sales tracking across 5 separate bookstore branches',
      'Java Swing graphical interface built with JForm and JTable',
      'Local MySQL database integration through XAMPP in NetBeans',
    ],
    techStack: ['Java', 'JForms', 'JTable', 'MySQL', 'NetBeans', 'XAMPP'],
    blueprint: 'desktop-tokobuku',
    previewImage: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_17.03.10_d807e80b.jpeg',
    previewLayout: 'square',
    liveUrl: null,
  },
];
