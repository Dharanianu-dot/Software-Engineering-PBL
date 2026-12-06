import { useState } from 'react';
import { RotateCcw, GraduationCap, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppDataProvider, useAppData } from './data/AppDataContext';
import LoginScreen from './components/LoginScreen';
import type { PortalRole } from './components/LoginScreen';
import StudentPortal from './components/StudentPortal';
import FacultyPortal from './components/FacultyPortal';
import AdminPortal from './components/AdminPortal';

function Toasts() {
  const { toasts } = useAppData();
  return (
    <div className="fixed bottom-5 right-5 z-50 space-y-2">
      {toasts.map((t) => (
        <div key={t.id} className={`flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg text-sm font-medium text-white animate-[fadeIn_.2s_ease-out] ${t.kind === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
          {t.kind === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {t.message}
        </div>
      ))}
    </div>
  );
}

function Shell() {
  const [portal, setPortal] = useState<PortalRole | null>(null);
  const { resetDemo, toast } = useAppData();

  const handleReset = () => {
    resetDemo();
    toast('Demo data has been reset to defaults.');
  };

  if (!portal) return <LoginScreen onLogin={setPortal} />;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-[#4a0d1f] text-white">
        <div className="px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 max-w-[1600px] mx-auto">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-5 h-5" />
            <div>
              <p className="text-sm font-semibold leading-tight">VVIT University, Nambur — B.Tech CSE (AI &amp; DS)</p>
              <p className="text-[11px] text-white/60">College Course Management System · AY 2026-27</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {portal.role !== 'admin' && (
              <button onClick={() => setPortal({ role: 'admin' })} className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium transition-colors">
                Admin Portal
              </button>
            )}
            {portal.role !== 'faculty' && (
              <button onClick={() => setPortal({ role: 'faculty', faculty: 'K. RajaniDevi' })} className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium transition-colors">
                Faculty Portal
              </button>
            )}
            {portal.role !== 'student' && (
              <button onClick={() => setPortal({ role: 'student', roll: '2025DADBT10001' })} className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium transition-colors">
                Student Portal
              </button>
            )}
            <button onClick={handleReset} className="flex items-center gap-1.5 rounded-lg bg-[#8a1c3a] hover:bg-[#6b1830] px-3 py-1.5 text-xs font-medium transition-colors">
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
            </button>
            <button
              onClick={() => setPortal(null)}
              className="rounded-lg border border-white/30 hover:bg-white/10 px-3 py-1.5 text-xs font-medium transition-colors"
            >
              Login Screen
            </button>
          </div>
        </div>
      </div>

      {portal.role === 'student' && <StudentPortal initialRoll={portal.roll} onLogout={() => setPortal(null)} />}
      {portal.role === 'faculty' && <FacultyPortal facultyName={portal.faculty} onLogout={() => setPortal(null)} />}
      {portal.role === 'admin' && <AdminPortal onLogout={() => setPortal(null)} />}
    </div>
  );
}

export default function App() {
  return (
    <AppDataProvider>
      <Shell />
      <Toasts />
    </AppDataProvider>
  );
}
