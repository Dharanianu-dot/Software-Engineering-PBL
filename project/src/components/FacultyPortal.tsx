import { useMemo, useState } from 'react';
import { LogOut, Phone, BookOpen, Users, Save, Plus, Upload, Search } from 'lucide-react';
import { ALL_ROLLS, COURSES, FACULTY, attendancePct } from '../data/masterData';
import { useAppData } from '../data/AppDataContext';
import { Card, SectionTitle, Badge, Bar, AttnBadge } from './ui';

export default function FacultyPortal({ facultyName, onLogout }: { facultyName: string; onLogout: () => void }) {
  const { data, setStudentSubjects, toast, save, addMaterial } = useAppData();
  const me = FACULTY.find((f) => f.name === facultyName)!;
  const myCourses = COURSES.filter((c) => me.courses.includes(c.code));
  const [activeCourse, setActiveCourse] = useState(myCourses[0]?.code ?? '');
  const [search, setSearch] = useState('');

  // Local working copies for the register; saved on demand
  const [presentMap, setPresentMap] = useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    ALL_ROLLS.forEach((r, i) => { m[r] = i % 9 !== 7; }); // realistic: mostly present
    return m;
  });
  const [mid1, setMid1] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    ALL_ROLLS.forEach((r) => { m[r] = String(data.students[r].subjects[activeCourse]?.mid1 ?? 18); });
    return m;
  });
  const [assignment, setAssignment] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    ALL_ROLLS.forEach((r) => { m[r] = String(data.students[r].subjects[activeCourse]?.assignment ?? 4); });
    return m;
  });

  const rolls = useMemo(
    () => ALL_ROLLS.filter((r) => r.includes(search.trim())),
    [search],
  );

  const presentCount = rolls.filter((r) => presentMap[r]).length;

  const switchCourse = (code: string) => {
    setActiveCourse(code);
    const m1: Record<string, string> = {}; const as: Record<string, string> = {};
    ALL_ROLLS.forEach((r) => {
      const s = data.students[r].subjects[code];
      m1[r] = String(s?.mid1 ?? 18); as[r] = String(s?.assignment ?? 4);
    });
    setMid1(m1); setAssignment(as);
  };

  const handleSave = () => {
    ALL_ROLLS.forEach((roll) => {
      const subjects = { ...data.students[roll].subjects };
      const s = { ...subjects[activeCourse] };
      s.mid1 = Math.min(25, Math.max(0, Number(mid1[roll]) || 0));
      s.assignment = Math.min(5, Math.max(0, Number(assignment[roll]) || 0));
      subjects[activeCourse] = s;
      setStudentSubjects(roll, subjects);
    });
    save();
  };

  const [matForm, setMatForm] = useState({ title: '', kind: 'Notes' as 'Notes' | 'Assignment' | 'Lab Manual' | 'Template' });
  const handlePost = () => {
    if (!matForm.title.trim()) { toast('Enter a title first', 'error'); return; }
    addMaterial({ courseCode: activeCourse, title: matForm.title.trim(), faculty: facultyName, kind: matForm.kind, posted: new Date().toISOString().slice(0, 10), status: matForm.kind === 'Assignment' ? 'Pending' : 'Material' });
    setMatForm({ title: '', kind: 'Notes' });
    toast('Material posted to Student Portal!');
    save();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-[#12294b] text-white sticky top-0 z-10 shadow">
        <div className="px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8a1c3a] flex items-center justify-center font-bold">{facultyName.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
            <div>
              <h1 className="font-semibold leading-tight">{facultyName}</h1>
              <p className="text-xs text-white/60">{me.designation} · Cabin {me.cabin}</p>
            </div>
            <Badge tone="maroon"><Phone className="w-3 h-3 mr-1" />{me.phone}</Badge>
          </div>
          <button onClick={onLogout} className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors"><LogOut className="w-4 h-4" /> Logout</button>
        </div>
      </header>

      <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Assigned Subject(s)</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{myCourses.map((c) => c.code).join(', ')}</p>
            <p className="text-xs text-gray-500">{myCourses[0]?.name}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Class Strength</p>
            <p className="text-lg font-bold text-gray-900 mt-1">74 Students</p>
            <p className="text-xs text-gray-500">DAIBT1 Section 01</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Class Register (session)</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{presentCount} / {rolls.length} Present</p>
            <p className="text-xs text-gray-500">{activeCourse}</p>
          </Card>
          <Card className="p-4 flex items-center justify-center">
            <button
              onClick={() => { setPresentMap(Object.fromEntries(ALL_ROLLS.map((r) => [r, true]))); toast('All students marked present'); }}
              className="w-full rounded-lg bg-emerald-600 text-white text-sm font-medium py-2.5 hover:bg-emerald-700 transition-colors"
            >
              Mark All Present
            </button>
          </Card>
        </div>

        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <SectionTitle icon={<BookOpen className="w-4 h-4" />} title={`Class Register — ${activeCourse}`} subtitle="Toggle Present/Absent, enter marks, then Save. Updates Student Portal live." />
            <div className="flex flex-wrap items-center gap-2">
              {myCourses.map((c) => (
                <button key={c.code} onClick={() => switchCourse(c.code)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${activeCourse === c.code ? 'bg-[#8a1c3a] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                  {c.code}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search roll number…"
              className="w-full sm:w-72 rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#12294b]" />
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-sm min-w-200">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
                  <th className="py-2 pr-3">Roll Number</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Attendance %</th>
                  <th className="py-2 pr-3 min-w-32">Progress</th>
                  <th className="py-2 pr-3">Mid-I (/25)</th>
                  <th className="py-2">Assignment (/5)</th>
                </tr>
              </thead>
              <tbody>
                {rolls.map((roll) => {
                  const s = data.students[roll].subjects[activeCourse];
                  const pct = attendancePct(s.attended, s.held);
                  return (
                    <tr key={roll} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-2 pr-3 font-mono font-medium text-gray-900">{roll}</td>
                      <td className="py-2 pr-3">
                        <div className="inline-flex rounded-lg overflow-hidden border border-gray-300">
                          <button onClick={() => setPresentMap((m) => ({ ...m, [roll]: true }))}
                            className={`px-3 py-1 text-xs font-medium transition-colors ${presentMap[roll] ? 'bg-emerald-600 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>Present</button>
                          <button onClick={() => setPresentMap((m) => ({ ...m, [roll]: false }))}
                            className={`px-3 py-1 text-xs font-medium transition-colors ${!presentMap[roll] ? 'bg-red-600 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>Absent</button>
                        </div>
                      </td>
                      <td className="py-2 pr-3">{pct}% <AttnBadge pct={pct} /></td>
                      <td className="py-2 pr-3"><Bar pct={pct} /></td>
                      <td className="py-2 pr-3">
                        <input type="number" min={0} max={25} value={mid1[roll]} onChange={(e) => setMid1((m) => ({ ...m, [roll]: e.target.value }))}
                          className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#12294b]" />
                      </td>
                      <td className="py-2">
                        <input type="number" min={0} max={5} value={assignment[roll]} onChange={(e) => setAssignment((m) => ({ ...m, [roll]: e.target.value }))}
                          className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#12294b]" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button onClick={handleSave} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#12294b] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#1c3a66] transition-colors">
            <Save className="w-4 h-4" /> Save
          </button>
        </Card>

        <Card className="p-5">
          <SectionTitle icon={<Upload className="w-4 h-4" />} title="Post Assignment / Study Material" subtitle={`Visible instantly in the Student Portal for ${activeCourse}`} />
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-60">
              <label className="text-xs font-medium text-gray-500 block mb-1">Title</label>
              <input value={matForm.title} onChange={(e) => setMatForm((f) => ({ ...f, title: e.target.value }))} placeholder={`e.g. ${activeCourse} Unit-II Notes`}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#12294b]" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 block mb-1">Type</label>
              <select value={matForm.kind} onChange={(e) => setMatForm((f) => ({ ...f, kind: e.target.value as typeof f.kind }))}
                className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#12294b]">
                <option>Notes</option><option>Assignment</option><option>Lab Manual</option><option>Template</option>
              </select>
            </div>
            <button onClick={handlePost} className="inline-flex items-center gap-2 rounded-lg bg-[#8a1c3a] text-white px-5 py-2 text-sm font-medium hover:bg-[#6b1830] transition-colors">
              <Plus className="w-4 h-4" /> Post
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">Expected grades are auto-computed from internal totals (O ≥ 27, A+ ≥ 24, A ≥ 21 out of 30).</p>
        </Card>
      </div>
    </div>
  );
}

