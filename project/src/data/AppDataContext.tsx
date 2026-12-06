import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ALL_ROLLS, COURSES, DEFAULT_CIRCULARS, DEFAULT_MATERIALS, defaultStudentFor,
} from './masterData';
import type { Circular, MaterialItem, SubjectRecord } from './masterData';

export interface StudentState {
  cgpa: number;
  subjects: Record<string, SubjectRecord>; // by course code
  electives: string[]; // enrolled elective codes
  attendance: Record<string, boolean>; // roll -> present (faculty portal, current subject-agnostic day toggle)
}

export interface AppData {
  students: Record<string, StudentState>;
  materials: MaterialItem[];
  circulars: Circular[];
  extraCourses: { code: string; name: string; credits: number; faculty: string; room: string; desc: string }[];
}

const STORAGE_KEY = 'vvit-ccms-demo-v1';

function buildDefaults(): AppData {
  const students: Record<string, StudentState> = {};
  for (const roll of ALL_ROLLS) {
    const d = defaultStudentFor(roll);
    const subjects: Record<string, SubjectRecord> = {};
    for (const s of d.subjects) subjects[s.code] = s;
    students[roll] = { cgpa: d.cgpa, subjects, electives: [], attendance: {} };
  }
  return {
    students,
    materials: DEFAULT_MATERIALS,
    circulars: DEFAULT_CIRCULARS,
    extraCourses: [
      { code: 'VAD201', name: 'Python for Data Science', credits: 2, faculty: 'Ch. Nagaratmaiah', room: 'Lab-2', desc: 'NumPy, Pandas, Matplotlib & intro ML workflows' },
      { code: 'VAD202', name: 'Competitive Programming Lab', credits: 2, faculty: 'K. P. Babu', room: 'Lab-4', desc: 'DSA problem solving, Codeforces & contest prep' },
      { code: 'VAD203', name: 'Full Stack Web Development', credits: 3, faculty: 'P. Srinivasa Rao', room: 'Lab-1', desc: 'React, Node.js, REST APIs & deployment' },
    ],
  };
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      if (parsed && parsed.students && Object.keys(parsed.students).length === ALL_ROLLS.length) return parsed;
    }
  } catch { /* corrupted storage -> rebuild */ }
  const fresh = buildDefaults();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh)); } catch { /* private mode */ }
  return fresh;
}

export interface Toast { id: number; message: string; kind: 'success' | 'error' }

interface Ctx {
  data: AppData;
  toasts: Toast[];
  save: () => void;
  toast: (message: string, kind?: 'success' | 'error') => void;
  setStudentSubjects: (roll: string, subjects: Record<string, SubjectRecord>) => void;
  setBulkAttendance: (present: Record<string, boolean>) => void;
  enrollElective: (roll: string, code: string) => void;
  addMaterial: (m: Omit<MaterialItem, 'id'>) => void;
  addCircular: (c: Omit<Circular, 'id'>) => void;
  addExtraCourse: (c: AppData['extraCourses'][number]) => void;
  resetDemo: () => void;
}

const AppDataContext = createContext<Ctx | null>(null);

let toastId = 0;

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => load());
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
  }, [data]);

  const toast = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    const id = ++toastId;
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const value = useMemo<Ctx>(() => ({
    data,
    toasts,
    toast,
    save: () => toast('Saved successfully!'),
    setStudentSubjects: (roll, subjects) =>
      setData((d) => ({ ...d, students: { ...d.students, [roll]: { ...d.students[roll], subjects } } })),
    setBulkAttendance: (present) =>
      setData((d) => {
        const students = { ...d.students };
        for (const roll of ALL_ROLLS) {
          students[roll] = { ...students[roll], attendance: { ...students[roll].attendance, [roll]: present[roll] } };
        }
        return { ...d, students };
      }),
    enrollElective: (roll, code) =>
      setData((d) => {
        const s = d.students[roll];
        if (s.electives.includes(code)) return d;
        return { ...d, students: { ...d.students, [roll]: { ...s, electives: [...s.electives, code] } } };
      }),
    addMaterial: (m) =>
      setData((d) => ({ ...d, materials: [{ ...m, id: `m${Date.now()}` }, ...d.materials] })),
    addCircular: (c) =>
      setData((d) => ({ ...d, circulars: [{ ...c, id: `c${Date.now()}` }, ...d.circulars] })),
    addExtraCourse: (c) =>
      setData((d) => ({ ...d, extraCourses: [...d.extraCourses, c] })),
    resetDemo: () => {
      const fresh = buildDefaults();
      setData(fresh);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh)); } catch { /* ignore */ }
    },
  }), [data, toasts, toast]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): Ctx {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}

export const CORE_COURSES = COURSES;
