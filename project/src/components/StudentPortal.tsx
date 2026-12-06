import { useState } from 'react';
import {
  LayoutDashboard, BookOpen, CalendarDays, CalendarCheck, ClipboardList, FolderOpen, LogOut, ChevronDown, GraduationCap,
} from 'lucide-react';
import { ALL_ROLLS } from '../data/masterData';
import { useAppData } from '../data/AppDataContext';
import { Card, Badge } from './ui';
import { DashboardTab, CoursesTab, TimetableTab, AttendanceTab, MarksTab, MaterialsTab } from './StudentPortalTabs';

export type StudentTab = 'dashboard' | 'courses' | 'timetable' | 'attendance' | 'marks' | 'materials';

const TABS: { id: StudentTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses', icon: BookOpen },
  { id: 'timetable', label: 'Weekly Timetable', icon: CalendarDays },
  { id: 'attendance', label: 'Subject Attendance', icon: CalendarCheck },
  { id: 'marks', label: 'Marks & Records', icon: ClipboardList },
  { id: 'materials', label: 'Assignments & Materials', icon: FolderOpen },
];

export default function StudentPortal({ initialRoll, onLogout }: { initialRoll: string; onLogout: () => void }) {
  const [roll, setRoll] = useState(initialRoll);
  const [tab, setTab] = useState<StudentTab>('dashboard');
  const { data } = useAppData();
  const state = data.students[roll];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className="w-16 md:w-64 bg-[#12294b] text-white flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-3 md:px-4 py-5 border-b border-white/10">
          <div className="w-9 h-9 rounded-lg bg-[#8a1c3a] flex items-center justify-center shrink-0"><GraduationCap className="w-5 h-5" /></div>
          <div className="hidden md:block">
            <p className="font-semibold leading-tight">Student Portal</p>
            <p className="text-xs text-white/60">VVIT University, Nambur</p>
          </div>
        </div>
        <nav className="flex-1 py-4 space-y-1 px-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${tab === t.id ? 'bg-[#8a1c3a] font-medium' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
              title={t.label}
            >
              <t.icon className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{t.label}</span>
            </button>
          ))}
        </nav>
        <button onClick={onLogout} className="flex items-center gap-3 px-4 py-4 text-sm text-white/70 hover:text-white border-t border-white/10 hover:bg-white/10 transition-colors">
          <LogOut className="w-4 h-4" /><span className="hidden md:inline">Logout</span>
        </button>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-semibold text-gray-900">B.Tech CSE (AI &amp; DS) — DAIBT1 Section 01</h1>
              <p className="text-xs text-gray-500">II Year - I Semester · AY 2026-27</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 hidden sm:inline">Viewing as</span>
              <div className="relative">
                <select
                  value={roll}
                  onChange={(e) => setRoll(e.target.value)}
                  className="appearance-none rounded-lg border border-gray-300 bg-gray-50 pl-3 pr-8 py-2 text-sm font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#8a1c3a] cursor-pointer"
                >
                  {ALL_ROLLS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-6">
          {tab === 'dashboard' && <DashboardTab roll={roll} state={state} />}
          {tab === 'courses' && <CoursesTab roll={roll} state={state} />}
          {tab === 'timetable' && <TimetableTab />}
          {tab === 'attendance' && <AttendanceTab state={state} />}
          {tab === 'marks' && <MarksTab state={state} />}
          {tab === 'materials' && <MaterialsTab />}
        </div>

        <footer className="px-6 pb-6">
          <Card className="p-3 text-center">
            <Badge tone="maroon">Demo mode — data persists in this browser. Faculty &amp; Admin edits reflect here instantly.</Badge>
          </Card>
        </footer>
      </main>
    </div>
  );
}
