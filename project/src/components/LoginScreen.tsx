import { useState } from 'react';
import { GraduationCap, UserRound, Users, ShieldCheck, ChevronDown } from 'lucide-react';
import { FACULTY, HOD, ALL_ROLLS } from '../data/masterData';
import { Card } from './ui';

export type PortalRole =
  | { role: 'student'; roll: string }
  | { role: 'faculty'; faculty: string }
  | { role: 'admin' };

export default function LoginScreen({ onLogin }: { onLogin: (p: PortalRole) => void }) {
  const [faculty, setFaculty] = useState(FACULTY[0].name);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4a0d1f] via-[#6b1830] to-[#12294b] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center text-white mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 border border-white/20 mb-4 backdrop-blur">
            <GraduationCap className="w-9 h-9" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">VVIT University, Nambur</h1>
          <p className="mt-2 text-white/80 text-lg">B.Tech CSE (Artificial Intelligence &amp; Data Science)</p>
          <p className="mt-1 text-white/60 text-sm">II Year — I Semester | DAIBT1 Section 01 | Academic Year 2026-27</p>
        </div>

        <Card className="p-6 md:p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-1">College Course Management System</h2>
          <p className="text-sm text-gray-500 mb-6">Choose a portal to explore the live demo — everything is pre-filled with real class data.</p>

          <div className="grid md:grid-cols-3 gap-4">
            <button
              onClick={() => onLogin({ role: 'student', roll: ALL_ROLLS[0] })}
              className="group text-left rounded-xl border border-gray-200 p-5 hover:border-[#8a1c3a] hover:shadow-lg transition-all bg-white"
            >
              <div className="w-11 h-11 rounded-lg bg-[#8a1c3a] text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <UserRound className="w-6 h-6" />
              </div>
              <p className="font-semibold text-gray-900">Student Portal</p>
              <p className="text-sm text-gray-500 mt-1">Login as Roll No: <span className="font-mono font-medium">2025DADBT10001</span></p>
              <span className="mt-3 inline-block text-sm font-medium text-[#8a1c3a]">One-Click Login →</span>
            </button>

            <div className="rounded-xl border border-gray-200 p-5 bg-white hover:border-[#12294b] hover:shadow-lg transition-all">
              <div className="w-11 h-11 rounded-lg bg-[#12294b] text-white flex items-center justify-center mb-3">
                <Users className="w-6 h-6" />
              </div>
              <p className="font-semibold text-gray-900">Faculty Portal</p>
              <p className="text-sm text-gray-500 mt-1">Login as any of the 9 faculty members</p>
              <div className="relative mt-3">
                <select
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-gray-300 bg-gray-50 pl-3 pr-8 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#12294b] cursor-pointer"
                >
                  {FACULTY.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name}{f.name === 'K. RajaniDevi' ? ' — Professor Incharge' : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              <button
                onClick={() => onLogin({ role: 'faculty', faculty })}
                className="mt-2 w-full rounded-lg bg-[#12294b] text-white text-sm font-medium py-2 hover:bg-[#1c3a66] transition-colors"
              >
                Login as {faculty.split(' ')[0]}
              </button>
            </div>

            <button
              onClick={() => onLogin({ role: 'admin' })}
              className="group text-left rounded-xl border border-gray-200 p-5 hover:border-amber-600 hover:shadow-lg transition-all bg-white"
            >
              <div className="w-11 h-11 rounded-lg bg-amber-700 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <p className="font-semibold text-gray-900">Admin / HOD Portal</p>
              <p className="text-sm text-gray-500 mt-1">{HOD.name} — {HOD.designation}</p>
              <span className="mt-3 inline-block text-sm font-medium text-amber-700">One-Click Login →</span>
            </button>
          </div>
        </Card>

        <p className="text-center text-white/50 text-xs mt-6">Department of CSE (AI &amp; DS) — Section DAIBT1 Section 01 • 74 Students • 9 Courses • 9 Faculty</p>
      </div>
    </div>
  );
}
