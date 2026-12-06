import { useState } from 'react';
import { LogOut, Users, BookOpen, GraduationCap, BarChart3, ShieldCheck, Plus, Save, Megaphone } from 'lucide-react';
import { ALL_ROLLS, COURSES, FACULTY, HOD, attendancePct, expectedGrade } from '../data/masterData';
import { useAppData } from '../data/AppDataContext';
import { Card, SectionTitle, Badge, Bar, AttnBadge, StatCard } from './ui';

type AdminTab = 'overview' | 'courses' | 'faculty' | 'reports';

export default function AdminPortal({ onLogout }: { onLogout: () => void }) {
  const { data, toast, save, addCircular } = useAppData();
  const [tab, setTab] = useState<AdminTab>('overview');

  // Course editor working copy
  const [courseEdits, setCourseEdits] = useState<Record<string, { room: string; credits: number }>>(
    Object.fromEntries(COURSES.map((c) => [c.code, { room: c.room, credits: c.credits }])),
  );
  // Faculty assignment working copy: courseCode -> faculty name
  const [assign, setAssign] = useState<Record<string, string>>(
    Object.fromEntries(COURSES.map((c) => [c.code, c.faculty])),
  );
  const [circular, setCircular] = useState('');

  const classStats = ALL_ROLLS.map((roll) => {
    const st = data.students[roll];
    let held = 0, attended = 0, midSum = 0;
    for (const c of COURSES) {
      const s = st.subjects[c.code];
      if (!s) continue;
      held += s.held; attended += s.attended; midSum += s.mid1;
    }
    return { roll, pct: attendancePct(attended, held), midAvg: Math.round((midSum / COURSES.length) * 10) / 10, cgpa: st.cgpa };
  });
  const classAvgPct = Math.round((classStats.reduce((a, s) => a + s.pct, 0) / classStats.length) * 10) / 10;
  const below75 = classStats.filter((s) => s.pct < 75).length;

  const TABS: { id: AdminTab; label: string; icon: typeof Users }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'courses', label: 'Manage Courses', icon: BookOpen },
    { id: 'faculty', label: 'Faculty Assignments', icon: Users },
    { id: 'reports', label: 'Class Attendance Report', icon: GraduationCap },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-[#4a0d1f] text-white sticky top-0 z-10 shadow">
        <div className="px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-700 flex items-center justify-center"><ShieldCheck className="w-5 h-5" /></div>
            <div>
              <h1 className="font-semibold leading-tight">Admin / HOD Portal</h1>
              <p className="text-xs text-white/60">{HOD.name} — {HOD.designation}</p>
            </div>
          </div>
          <button onClick={onLogout} className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors"><LogOut className="w-4 h-4" /> Logout</button>
        </div>
        <nav className="px-4 md:px-6 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${tab === t.id ? 'border-amber-400 text-white' : 'border-transparent text-white/60 hover:text-white'}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
        {tab === 'overview' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Students" value="74" sub="2025DADBT10001–074" icon={<GraduationCap className="w-5 h-5" />} />
              <StatCard label="Faculty" value="9" sub="CAD Department" icon={<Users className="w-5 h-5" />} />
              <StatCard label="Courses" value="9" sub="26 Credits Total" icon={<BookOpen className="w-5 h-5" />} />
              <StatCard label="Department" value="CSE - AI & DS" sub="DAIBT1 Section 01" icon={<ShieldCheck className="w-5 h-5" />} />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="p-5">
                <SectionTitle icon={<BarChart3 className="w-4 h-4" />} title="Class Health Snapshot" subtitle="II Year - I Sem · AY 2026-27" />
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1"><span className="text-gray-600">Class Average Attendance</span><span className="font-semibold">{classAvgPct}%</span></div>
                    <Bar pct={classAvgPct} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3">
                      <p className="text-2xl font-bold text-emerald-700">{74 - below75}</p>
                      <p className="text-xs text-emerald-700/80">Students ≥ 75% (Eligible)</p>
                    </div>
                    <div className="rounded-lg bg-red-50 border border-red-200 p-3">
                      <p className="text-2xl font-bold text-red-700">{below75}</p>
                      <p className="text-xs text-red-700/80">Students below 75%</p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
                    <p className="text-sm text-gray-600">Class Average Mid-I Score</p>
                    <p className="text-2xl font-bold text-[#8a1c3a]">{Math.round((classStats.reduce((a, s) => a + s.midAvg, 0) / classStats.length) * 10) / 10} <span className="text-sm text-gray-400">/ 25 avg per subject</span></p>
                  </div>
                </div>
              </Card>

              <Card className="p-5">
                <SectionTitle icon={<Megaphone className="w-4 h-4" />} title="Publish Circular / Notice" subtitle="Appears instantly on every student dashboard" />
                <input value={circular} onChange={(e) => setCircular(e.target.value)} placeholder="e.g. Mid-II Examination Timetable Released"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8a1c3a]" />
                <button
                  onClick={() => {
                    if (!circular.trim()) { toast('Enter a notice title first', 'error'); return; }
                    addCircular({ title: circular.trim(), date: new Date().toISOString().slice(0, 10), tag: 'General' });
                    setCircular(''); toast('Circular published!'); save();
                  }}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#8a1c3a] text-white px-5 py-2 text-sm font-medium hover:bg-[#6b1830] transition-colors"
                >
                  <Plus className="w-4 h-4" /> Publish
                </button>
                <div className="mt-4 space-y-2 max-h-48 overflow-y-auto">
                  {data.circulars.slice(0, 4).map((c) => (
                    <div key={c.id} className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-2 text-sm text-gray-700">{c.title}</div>
                  ))}
                </div>
              </Card>
            </div>
          </>
        )}

        {tab === 'courses' && (
          <Card className="p-5">
            <SectionTitle icon={<BookOpen className="w-4 h-4" />} title="Manage Courses — II Year I Sem" subtitle="Edit room allocation and credits, then Save" />
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-sm min-w-160">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
                    <th className="py-2 pr-3">Code</th><th className="py-2 pr-3">Course Name</th><th className="py-2 pr-3">Faculty</th>
                    <th className="py-2 pr-3">Credits</th><th className="py-2 pr-3">Room</th><th className="py-2">Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {COURSES.map((c) => (
                    <tr key={c.code} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2.5 pr-3 font-mono font-medium text-[#8a1c3a]">{c.code}</td>
                      <td className="py-2.5 pr-3">{c.name}</td>
                      <td className="py-2.5 pr-3">{assign[c.code]}</td>
                      <td className="py-2.5 pr-3">
                        <input type="number" min={1} max={6} value={courseEdits[c.code].credits}
                          onChange={(e) => setCourseEdits((m) => ({ ...m, [c.code]: { ...m[c.code], credits: Number(e.target.value) || 1 } }))}
                          className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#8a1c3a]" />
                      </td>
                      <td className="py-2.5 pr-3">
                        <select value={courseEdits[c.code].room}
                          onChange={(e) => setCourseEdits((m) => ({ ...m, [c.code]: { ...m[c.code], room: e.target.value } }))}
                          className="rounded-lg border border-gray-300 bg-gray-50 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#8a1c3a]">
                          <option>T-118</option><option>T-302</option><option>Lab-1</option><option>Lab-2</option><option>Lab-4</option>
                        </select>
                      </td>
                      <td className="py-2.5 text-gray-600">{c.phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button onClick={() => { toast('Course details saved!'); save(); }} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#12294b] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#1c3a66] transition-colors">
              <Save className="w-4 h-4" /> Save
            </button>
          </Card>
        )}

        {tab === 'faculty' && (
          <Card className="p-5">
            <SectionTitle icon={<Users className="w-4 h-4" />} title="Faculty Assignments" subtitle="Reassign any course to a faculty member, then Save" />
            <div className="grid md:grid-cols-2 gap-4">
              {COURSES.map((c) => (
                <div key={c.code} className="rounded-xl border border-gray-200 p-4 hover:border-[#8a1c3a] transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#8a1c3a]">{c.code}</p>
                      <p className="font-medium text-gray-900 text-sm">{c.name}</p>
                    </div>
                    <Badge tone="maroon">{c.credits} cr</Badge>
                  </div>
                  <select value={assign[c.code]} onChange={(e) => setAssign((m) => ({ ...m, [c.code]: e.target.value }))}
                    className="mt-3 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#12294b]">
                    {FACULTY.map((f) => <option key={f.name} value={f.name}>{f.name} — {f.designation}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <button onClick={() => { toast('Faculty assignments saved!'); save(); }} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#12294b] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#1c3a66] transition-colors">
              <Save className="w-4 h-4" /> Save
            </button>
          </Card>
        )}

        {tab === 'reports' && (
          <Card className="p-5">
            <SectionTitle icon={<GraduationCap className="w-4 h-4" />} title="Class-Wide Attendance & Performance Report" subtitle={`74 students · Class average ${classAvgPct}% · ${below75} below 75% threshold`} />
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-sm min-w-160">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
                    <th className="py-2 pr-3">#</th><th className="py-2 pr-3">Roll Number</th><th className="py-2 pr-3">Attendance %</th>
                    <th className="py-2 pr-3 min-w-32">Progress</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Avg Mid-I</th><th className="py-2">CGPA</th>
                  </tr>
                </thead>
                <tbody>
                  {classStats.map((s, i) => (
                    <tr key={s.roll} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2 pr-3 text-gray-400">{i + 1}</td>
                      <td className="py-2 pr-3 font-mono font-medium text-gray-900">{s.roll}</td>
                      <td className="py-2 pr-3 font-semibold">{s.pct}%</td>
                      <td className="py-2 pr-3"><Bar pct={s.pct} /></td>
                      <td className="py-2 pr-3"><AttnBadge pct={s.pct} /></td>
                      <td className="py-2 pr-3">{s.midAvg}</td>
                      <td className="py-2"><Badge tone="blue">{s.cgpa.toFixed(2)}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400 mt-3 flex items-center gap-1"><Plus className="w-3 h-3" /> Expected grade scale: O ≥ 27, A+ ≥ 24, A ≥ 21 (internal /30). Applies to {expectedGrade(25, 5)} and below.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
