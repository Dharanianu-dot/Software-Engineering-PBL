export interface Course {
  code: string;
  name: string;
  credits: number;
  faculty: string;
  phone: string;
  room: string;
  type: 'Core' | 'HS&M' | 'Add-On';
}

export const COURSES: Course[] = [
  { code: 'MATL201', name: 'Complex Variables and Linear Algebra', credits: 4, faculty: 'Ch. Nagaratmaiah', phone: '94414 04449', room: 'T-302', type: 'Core' },
  { code: 'CSEL201', name: 'Discrete Mathematical Structures', credits: 3, faculty: 'Ch. Maheswari', phone: '98665 62870', room: 'T-302', type: 'Core' },
  { code: 'CSEL202', name: 'Object Oriented Programming in Java', credits: 4, faculty: 'K. RajaniDevi', phone: '99482 03275', room: 'T-118', type: 'Core' },
  { code: 'CSEL203', name: 'Data Structures and Algorithms', credits: 4, faculty: 'K. P. Babu', phone: '98661 60461', room: 'T-118', type: 'Core' },
  { code: 'CSEL204', name: 'Computer Organization and Architecture', credits: 3, faculty: 'Venkata Hanuman', phone: '91776 79686', room: 'T-118', type: 'Core' },
  { code: 'CSEL207', name: 'Software Engineering', credits: 3, faculty: 'P. Srinivasa Rao', phone: '99084 58099', room: 'T-118', type: 'Core' },
  { code: 'HSMP101', name: 'Quantitative Skills', credits: 2, faculty: 'B. Srinivasa Rao', phone: '77805 31448', room: 'T-302', type: 'HS&M' },
  { code: 'HSML103', name: 'Universal Human Values', credits: 2, faculty: 'B. Sireesha', phone: '99085 68468', room: 'T-118', type: 'HS&M' },
  { code: 'HSMN103', name: 'Burlington', credits: 1, faculty: 'P. V. Dharmarajan', phone: '—', room: 'T-302', type: 'HS&M' },
];

export interface FacultyMember {
  name: string;
  designation: string;
  phone: string;
  courses: string[];
  cabin: string;
}

export const FACULTY: FacultyMember[] = [
  { name: 'K. RajaniDevi', designation: 'Professor & Professor Incharge', phone: '99482 03275', courses: ['CSEL202'], cabin: 'T-118' },
  { name: 'Ch. Nagaratmaiah', designation: 'Associate Professor', phone: '94414 04449', courses: ['MATL201'], cabin: 'T-302' },
  { name: 'Ch. Maheswari', designation: 'Associate Professor', phone: '98665 62870', courses: ['CSEL201'], cabin: 'T-302' },
  { name: 'K. P. Babu', designation: 'Associate Professor', phone: '98661 60461', courses: ['CSEL203'], cabin: 'T-118' },
  { name: 'Venkata Hanuman', designation: 'Associate Professor', phone: '91776 79686', courses: ['CSEL204'], cabin: 'T-118' },
  { name: 'P. Srinivasa Rao', designation: 'Professor', phone: '99084 58099', courses: ['CSEL207'], cabin: 'T-118' },
  { name: 'B. Srinivasa Rao', designation: 'Assistant Professor', phone: '77805 31448', courses: ['HSMP101'], cabin: 'T-302' },
  { name: 'B. Sireesha', designation: 'Assistant Professor', phone: '99085 68468', courses: ['HSML103'], cabin: 'T-118' },
  { name: 'P. V. Dharmarajan', designation: 'Assistant Professor', phone: '—', courses: ['HSMN103'], cabin: 'T-302' },
];

export const HOD = { name: 'T. Sudheer', designation: 'Head of Department, CAD' };

export const TOTAL_STUDENTS = 74;
export const ROLL_PREFIX = '2025DADBT1';

export function rollNumber(index: number): string {
  return `${ROLL_PREFIX}${String(index + 1).padStart(5, '0')}`;
}

export const ALL_ROLLS: string[] = Array.from({ length: TOTAL_STUDENTS }, (_, i) => rollNumber(i));

// Deterministic pseudo-random so every reload shows the same realistic data per roll number
function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function rollSeed(roll: string, courseCode: string): number {
  let h = 7;
  const key = roll + courseCode;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 1000000007;
  return h;
}

export interface SubjectRecord {
  code: string;
  held: number;
  attended: number;
  assignment: number; // /5
  mid1: number; // /25
}

export function defaultSubjectsFor(roll: string): SubjectRecord[] {
  const rnd = seededRand(rollSeed(roll, 'seed'));
  return COURSES.map((c) => {
    const held = 28 + Math.floor(rnd() * 10); // 28-37
    const ratio = c.code === 'HSMN103' ? 0.85 + rnd() * 0.12 : 0.78 + rnd() * 0.2;
    const attended = Math.min(held, Math.max(20, Math.round(held * ratio)));
    const assignment = 3 + Math.floor(rnd() * 3); // 3-5
    const mid1 = 14 + Math.floor(rnd() * 11); // 14-24
    return { code: c.code, held, attended, assignment, mid1 };
  });
}

export interface StudentDefaults {
  cgpa: number;
  subjects: SubjectRecord[];
}

export function defaultStudentFor(roll: string): StudentDefaults {
  const rnd = seededRand(rollSeed(roll, 'cgpa'));
  const cgpa = Number((8.4 + rnd() * 1.3).toFixed(2));
  return { cgpa, subjects: defaultSubjectsFor(roll) };
}

export const ELECTIVE_CATALOG = [
  { code: 'VAD201', name: 'Python for Data Science', credits: 2, faculty: 'Ch. Nagaratmaiah', room: 'Lab-2', desc: 'NumPy, Pandas, Matplotlib & intro ML workflows' },
  { code: 'VAD202', name: 'Competitive Programming Lab', credits: 2, faculty: 'K. P. Babu', room: 'Lab-4', desc: 'DSA problem solving, Codeforces & contest prep' },
  { code: 'VAD203', name: 'Full Stack Web Development', credits: 3, faculty: 'P. Srinivasa Rao', room: 'Lab-1', desc: 'React, Node.js, REST APIs & deployment' },
];

export const TIMINGS = [
  { label: 'P1', time: '8:20 - 9:10' },
  { label: 'P2', time: '9:10 - 10:00' },
  { label: 'Break', time: '10:00 - 10:20' },
  { label: 'P3', time: '10:20 - 11:05' },
  { label: 'P4', time: '11:05 - 11:50' },
  { label: 'Lunch', time: '11:50 - 12:40' },
  { label: 'P5', time: '12:40 - 1:40' },
  { label: 'P6', time: '1:40 - 2:40' },
  { label: 'Break', time: '2:40 - 2:50' },
  { label: 'P7', time: '2:50 - 3:50' },
];

export type Slot = string | null; // course code, 'Clubs', or null for break
export interface DaySchedule { day: string; slots: Slot[]; }

export const TIMETABLE: DaySchedule[] = [
  { day: 'Monday', slots: ['CSEL201', 'HSMP101', null, 'CSEL207', 'CSEL207', null, 'CSEL204', 'CSEL204', null, 'HSML103'] },
  { day: 'Tuesday', slots: ['CSEL203', 'CSEL203', null, 'CSEL202', 'CSEL202', null, 'MATL201', 'HSMN103', null, 'CSEL201'] },
  { day: 'Wednesday', slots: ['HSMP101', 'CSEL201', null, 'CSEL207', 'CSEL207', null, 'CSEL207', 'CSEL207', null, 'HSML103'] },
  { day: 'Thursday', slots: ['CSEL202', 'CSEL202', null, 'CSEL203', 'CSEL203', null, 'CSEL201', 'MATL201', null, 'MATL201'] },
  { day: 'Friday', slots: ['CSEL207', 'CSEL207', null, 'CSEL204', 'CSEL204', null, 'MATL201', 'Clubs', null, 'Clubs'] },
  { day: 'Saturday', slots: ['CSEL203', 'CSEL203', null, 'CSEL202', 'CSEL202', null, 'HSMN103', 'MATL201', null, 'CSEL201'] },
];

export interface MaterialItem {
  id: string;
  courseCode: string;
  title: string;
  faculty: string;
  kind: 'Notes' | 'Assignment' | 'Lab Manual' | 'Template';
  posted: string;
  due?: string;
  status: 'Submitted' | 'Pending' | 'Material';
}

export const DEFAULT_MATERIALS: MaterialItem[] = [
  { id: 'm1', courseCode: 'CSEL207', title: 'SRS Document Submission — Library Management System', faculty: 'P. Srinivasa Rao', kind: 'Assignment', posted: '2026-11-10', due: '2026-11-21', status: 'Pending' },
  { id: 'm2', courseCode: 'CSEL202', title: 'Java OOP Lab Manual — Inheritance & Collections', faculty: 'K. RajaniDevi', kind: 'Lab Manual', posted: '2026-11-08', status: 'Material' },
  { id: 'm3', courseCode: 'CSEL203', title: 'Trees & Graphs Notes (Unit-III)', faculty: 'K. P. Babu', kind: 'Notes', posted: '2026-11-06', status: 'Material' },
  { id: 'm4', courseCode: 'MATL201', title: 'Complex Integration Problem Set — Assignment 2', faculty: 'Ch. Nagaratmaiah', kind: 'Assignment', posted: '2026-11-05', due: '2026-11-18', status: 'Submitted' },
  { id: 'm5', courseCode: 'CSEL204', title: 'Pipelining & Memory Hierarchy — Unit-II Notes', faculty: 'Venkata Hanuman', kind: 'Notes', posted: '2026-11-04', status: 'Material' },
  { id: 'm6', courseCode: 'CSEL202', title: 'Mini Project — Library Management in Java (Abstract)', faculty: 'K. RajaniDevi', kind: 'Assignment', posted: '2026-11-03', due: '2026-11-25', status: 'Pending' },
  { id: 'm7', courseCode: 'CSEL207', title: 'SRS Document Template (IEEE 830 Format)', faculty: 'P. Srinivasa Rao', kind: 'Template', posted: '2026-11-02', status: 'Material' },
  { id: 'm8', courseCode: 'CSEL203', title: 'Assignment 1 — Sorting & Hashing (Submitted)', faculty: 'K. P. Babu', kind: 'Assignment', posted: '2026-10-28', due: '2026-11-05', status: 'Submitted' },
];

export interface Circular {
  id: string;
  title: string;
  date: string;
  tag: 'Exam' | 'Academics' | 'Events' | 'General';
}

export const DEFAULT_CIRCULARS: Circular[] = [
  { id: 'c1', title: 'Mid-I Examinations Schedule Released — Check Notice Board', date: '2026-11-14', tag: 'Exam' },
  { id: 'c2', title: 'Course Registration Verification for II Year - I Sem (DAIBT1)', date: '2026-11-12', tag: 'Academics' },
  { id: 'c3', title: 'Friday Clubs Session at 1:40 PM — All Clubs to Assemble', date: '2026-11-13', tag: 'Events' },
  { id: 'c4', title: 'Library books return deadline extended to Nov 30', date: '2026-11-11', tag: 'General' },
  { id: 'c5', title: 'Guest Lecture on "AI in Industry 5.0" — Nov 20, Seminar Hall', date: '2026-11-10', tag: 'Events' },
];

export function expectedGrade(mid1: number, assignment: number): string {
  const total = mid1 + assignment;
  if (total >= 27) return 'O';
  if (total >= 24) return 'A+';
  if (total >= 21) return 'A';
  if (total >= 18) return 'B+';
  return 'B';
}

export function attendancePct(attended: number, held: number): number {
  if (held === 0) return 0;
  return Math.round((attended / held) * 1000) / 10;
}
