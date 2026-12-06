import { CalendarDays, BookOpen, ClipboardList, Bell, PlusCircle, Download, Megaphone, Clock } from 'lucide-react';
import { COURSES, ELECTIVE_CATALOG, TIMETABLE, TIMINGS, attendancePct, expectedGrade } from '../data/masterData';
import { useAppData } from '../data/AppDataContext';
import type { StudentState } from '../data/AppDataContext';
import { Card, SectionTitle, Badge, AttnBadge, Bar, StatCard } from './ui';
import type { StudentTab } from './StudentPortal';

interface Props {
  roll: string;
  state: StudentState;
  tab: StudentTab;
}

const DAY_IDX = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function todayClasses(): { day: string; isToday: boolean } {
  const now = new Date();
  const idx = now.getDay();
  const day = idx === 0 ? 'Monday' : DAY_IDX[idx]; // show Monday on Sunday
  return { day, isToday: idx !== 0 };
}

export function DashboardTab({ roll, state }: { roll: string; state: StudentState }) {
  const { data } = useAppData();

  const totals = COURSES.reduce(
    (acc, c) => {
      const s = state.subjects[c.code];
      if (!s) return acc;
      acc.held += s.held; acc.attended += s.attended;
      return acc;
    },
    { held: 0, attended: 0 },
  );
  const overall = attendancePct(totals.attended, totals.held);
  const baseCredits = COURSES.reduce((a, c) => a + c.credits, 0);
  const electiveCredits = state.electives.reduce((a, code) => a + (ELECTIVE_CATALOG.find((e) => e.code === code)?.credits ?? 0), 0);
  const { day } = todayClasses();
  const todayRow = TIMETABLE.find((t) => t.day === day)!;

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-r from-[#4a0d1f] to-[#8a1c3a] text-white p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-white/70 text-sm">Student Roll Number</p>
            <h2 className="text-2xl md:text-3xl font-bold font-mono tracking-wide">{roll}</h2>
            <p className="mt-1 text-white/85 text-sm">B.Tech CSE (AI &amp; DS) | II Year - I Sem | DAIBT1 Section 01</p>
          </div>
          <div className="text-right text-sm">
            <p><span className="text-white/70">Professor Incharge:</span> <span className="font-medium">K. RajaniDevi</span></p>
            <p><span className="text-white/70">Scholar:</span> <span className="font-medium">Mounika.</span></p>
            <p><span className="text-white/70">AY:</span> <span className="font-medium">2026-27</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Overall Attendance" value={`${overall}%`} sub="Eligible >75%" icon={<CalendarDays className="w-5 h-5" />} />
        <StatCard label="Current CGPA" value={state.cgpa.toFixed(2)} sub="Upto I Year II Sem" icon={<BookOpen className="w-5 h-5" />} />
        <StatCard label="Registered Courses" value={`${9 + state.electives.length} Subjects / ${baseCredits + electiveCredits} Credits`} sub="II Year - I Semester" icon={<ClipboardList className="w-5 h-5" />} />
        <StatCard label="Upcoming Exams" value="Mid-1 Exams" sub="Start Nov 24, 2026" icon={<Bell className="w-5 h-5" />} />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="p-5 lg:col-span-3">
          <SectionTitle icon={<Clock className="w-4 h-4" />} title={`Today's Classes — ${day}`} subtitle="Exact VVIT period timings" />
          <div className="space-y-2">
            {todayRow.slots.map((slot, i) => {
              const t = TIMINGS[i];
              if (slot === null) {
                return (
                  <div key={i} className="flex items-center gap-3 rounded-lg bg-gray-50 border border-dashed border-gray-200 px-3 py-2">
                    <span className="text-xs font-semibold text-gray-400 w-24">{t.label} · {t.time}</span>
                    <span className="text-sm text-gray-400 italic">{t.label === 'Lunch' ? 'Lunch Break' : 'Short Break'}</span>
                  </div>
                );
              }
              const course = COURSES.find((c) => c.code === slot);
              const isClubs = slot === 'Clubs';
              return (
                <div key={i} className={`flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2 ${isClubs ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50'}`}>
                  <span className="text-xs font-semibold text-[#8a1c3a] w-24">{t.label} · {t.time}</span>
                  <span className="text-sm font-medium text-gray-900 flex-1 min-w-40">{isClubs ? 'Friday Clubs Session' : `${course?.code} — ${course?.name}`}</span>
                  {!isClubs && <Badge tone="gray">{course?.faculty}</Badge>}
                  <Badge tone={isClubs ? 'blue' : 'maroon'}>{isClubs ? 'Seminar Hall' : course?.room}</Badge>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <SectionTitle icon={<Megaphone className="w-4 h-4" />} title="Circulars & Notices" subtitle="Latest department updates" />
          <ul className="space-y-3">
            {data.circulars.slice(0, 5).map((c) => (
              <li key={c.id} className="flex gap-3 items-start rounded-lg border border-gray-100 bg-gray-50 p-3 hover:border-[#e8c4cf] transition-colors">
                <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${c.tag === 'Exam' ? 'bg-red-500' : c.tag === 'Events' ? 'bg-blue-500' : 'bg-emerald-500'}`} />
                <div>
                  <p className="text-sm font-medium text-gray-900 leading-snug">{c.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{new Date(c.date).toDateString().slice(4)} · {c.tag}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export function CoursesTab({ state, roll }: { state: StudentState; roll: string }) {
  const { data, enrollElective, toast, save } = useAppData();
  const baseCredits = COURSES.reduce((a, c) => a + c.credits, 0);
  const electiveCredits = state.electives.reduce((a, code) => a + (data.extraCourses.find((e) => e.code === code)?.credits ?? 0), 0);

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <SectionTitle icon={<BookOpen className="w-4 h-4" />} title="Registered Courses (II Year - I Sem)" subtitle={`Roll No: ${roll} · Total ${9 + state.electives.length} subjects · ${baseCredits + electiveCredits} credits`} />
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-sm min-w-160">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
                <th className="py-2 pr-3">Course Code</th>
                <th className="py-2 pr-3">Course Name</th>
                <th className="py-2 pr-3">Credits</th>
                <th className="py-2 pr-3">Faculty</th>
                <th className="py-2 pr-3">Contact</th>
                <th className="py-2 pr-3">Room</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {COURSES.map((c) => (
                <tr key={c.code} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-2.5 pr-3 font-mono font-medium text-[#8a1c3a]">{c.code}</td>
                  <td className="py-2.5 pr-3 text-gray-900">{c.name}</td>
                  <td className="py-2.5 pr-3">{c.credits}</td>
                  <td className="py-2.5 pr-3">{c.faculty}{c.faculty === 'K. RajaniDevi' ? ' (Professor Incharge)' : ''}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{c.phone}</td>
                  <td className="py-2.5 pr-3"><Badge tone="maroon">{c.room}</Badge></td>
                  <td className="py-2.5"><Badge tone="green">Enrolled</Badge></td>
                </tr>
              ))}
              {state.electives.map((code) => {
                const e = data.extraCourses.find((x) => x.code === code);
                if (!e) return null;
                return (
                  <tr key={code} className="border-b border-gray-100 bg-blue-50/40">
                    <td className="py-2.5 pr-3 font-mono font-medium text-blue-700">{e.code}</td>
                    <td className="py-2.5 pr-3 text-gray-900">{e.name} <Badge tone="blue">Add-On</Badge></td>
                    <td className="py-2.5 pr-3">{e.credits}</td>
                    <td className="py-2.5 pr-3">{e.faculty}</td>
                    <td className="py-2.5 pr-3 text-gray-600">—</td>
                    <td className="py-2.5 pr-3"><Badge tone="blue">{e.room}</Badge></td>
                    <td className="py-2.5"><Badge tone="green">Enrolled</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5">
        <SectionTitle icon={<PlusCircle className="w-4 h-4" />} title="Elective / Add-On Course Enrollment" subtitle={`Current total: ${baseCredits + electiveCredits} credits — enrolling updates credits live`} />
        <div className="grid md:grid-cols-3 gap-4">
          {data.extraCourses.map((e) => {
            const enrolled = state.electives.includes(e.code);
            return (
              <div key={e.code} className={`rounded-xl border p-4 transition-colors ${enrolled ? 'border-emerald-300 bg-emerald-50' : 'border-gray-200 hover:border-[#8a1c3a]'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-semibold text-gray-500">{e.code}</p>
                    <p className="font-medium text-gray-900">{e.name}</p>
                  </div>
                  <Badge tone={enrolled ? 'green' : 'gray'}>{e.credits} cr</Badge>
                </div>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">{e.desc}</p>
                <p className="text-xs text-gray-500 mt-1">{e.faculty} · {e.room}</p>
                <button
                  disabled={enrolled}
                  onClick={() => { enrollElective(roll, e.code); toast(`Enrolled in ${e.name}!`); save(); }}
                  className={`mt-3 w-full rounded-lg py-1.5 text-sm font-medium transition-colors ${enrolled ? 'bg-emerald-100 text-emerald-700 cursor-default' : 'bg-[#8a1c3a] text-white hover:bg-[#6b1830]'}`}
                >
                  {enrolled ? 'Enrolled ✓' : 'Enroll'}
                </button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export function TimetableTab() {
  const { day: today } = todayClasses();
  return (
    <Card className="p-5">
      <SectionTitle icon={<CalendarDays className="w-4 h-4" />} title="Weekly Timetable — DAIBT1 Section 01" subtitle="Truth Block T-118 & T-302 · 8:20 AM to 3:50 PM" />
      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-xs border-collapse min-w-200">
          <thead>
            <tr>
              <th className="border border-gray-200 bg-gray-50 px-2 py-2 text-gray-500">Period</th>
              {TIMINGS.map((t) => (
                <th key={t.label} className={`border border-gray-200 px-2 py-2 ${t.label.includes('Break') || t.label === 'Lunch' ? 'bg-gray-100 text-gray-400' : 'bg-[#12294b] text-white'}`}>
                  <div className="font-semibold">{t.label}</div>
                  <div className="font-normal opacity-80">{t.time}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TIMETABLE.map((row) => (
              <tr key={row.day} className={row.day === today ? 'bg-amber-50/70' : ''}>
                <th className={`border border-gray-200 px-2 py-2 text-left ${row.day === today ? 'text-amber-700' : 'text-gray-700'}`}>
                  {row.day}
                  {row.day === today && <span className="ml-1 text-amber-500">•</span>}
                </th>
                {row.slots.map((slot, i) => {
                  if (slot === null) return <td key={i} className="border border-gray-200 bg-gray-100 text-gray-400 text-center py-2 italic">{TIMINGS[i].label === 'Lunch' ? 'Lunch' : 'Break'}</td>;
                  if (slot === 'Clubs') return <td key={i} className="border border-gray-200 bg-blue-50 text-blue-700 text-center py-2 font-medium">Clubs</td>;
                  const course = COURSES.find((c) => c.code === slot)!;
                  return (
                    <td key={i} className="border border-gray-200 px-2 py-2 text-center align-middle">
                      <div className="font-semibold text-[#8a1c3a]">{slot}</div>
                      <div className="text-gray-500">{course.room}</div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-500 mt-3 flex items-center gap-1"><Download className="w-3 h-3" /> Timetable effective from 10-Nov-2026 (II Year - I Sem, Regular)</p>
    </Card>
  );
}

export function AttendanceTab({ state }: { state: StudentState }) {
  return (
    <Card className="p-5">
      <SectionTitle icon={<CalendarDays className="w-4 h-4" />} title="Subject-Wise Attendance" subtitle="Minimum 75% required for exam eligibility" />
      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-sm min-w-160">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
              <th className="py-2 pr-3">Code</th>
              <th className="py-2 pr-3">Subject</th>
              <th className="py-2 pr-3">Faculty</th>
              <th className="py-2 pr-3">Held</th>
              <th className="py-2 pr-3">Attended</th>
              <th className="py-2 pr-3">%</th>
              <th className="py-2 pr-3 min-w-40">Progress</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {COURSES.map((c) => {
              const s = state.subjects[c.code];
              const pct = attendancePct(s.attended, s.held);
              return (
                <tr key={c.code} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-2.5 pr-3 font-mono font-medium text-[#8a1c3a]">{c.code}</td>
                  <td className="py-2.5 pr-3 text-gray-900">{c.name}</td>
                  <td className="py-2.5 pr-3 text-gray-600">{c.faculty}</td>
                  <td className="py-2.5 pr-3">{s.held}</td>
                  <td className="py-2.5 pr-3">{s.attended}</td>
                  <td className="py-2.5 pr-3 font-semibold">{pct}%</td>
                  <td className="py-2.5 pr-3"><Bar pct={pct} /></td>
                  <td className="py-2.5"><AttnBadge pct={pct} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function MarksTab({ state }: { state: StudentState }) {
  return (
    <div className="grid lg:grid-cols-5 gap-6">
      <Card className="p-5 lg:col-span-3">
        <SectionTitle icon={<ClipboardList className="w-4 h-4" />} title="Internal Marks — II Year I Sem (Mid-1)" subtitle="Assignment /5 · Mid-I /25 · Internal Total /30" />
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-sm min-w-160">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
                <th className="py-2 pr-3">Code</th>
                <th className="py-2 pr-3">Subject</th>
                <th className="py-2 pr-3">Assign (/5)</th>
                <th className="py-2 pr-3">Mid-I (/25)</th>
                <th className="py-2 pr-3">Total (/30)</th>
                <th className="py-2">Exp. Grade</th>
              </tr>
            </thead>
            <tbody>
              {COURSES.map((c) => {
                const s = state.subjects[c.code];
                const total = s.assignment + s.mid1;
                return (
                  <tr key={c.code} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-2.5 pr-3 font-mono font-medium text-[#8a1c3a]">{c.code}</td>
                    <td className="py-2.5 pr-3 text-gray-900">{c.name}</td>
                    <td className="py-2.5 pr-3">{s.assignment}</td>
                    <td className="py-2.5 pr-3">{s.mid1}</td>
                    <td className="py-2.5 pr-3 font-semibold">{total}</td>
                    <td className="py-2.5"><Badge tone={expectedGrade(s.mid1, s.assignment).startsWith('O') ? 'green' : 'blue'}>{expectedGrade(s.mid1, s.assignment)}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5 lg:col-span-2">
        <SectionTitle icon={<BookOpen className="w-4 h-4" />} title="Semester Grade Card" subtitle="Previous performance summary" />
        <div className="space-y-3">
          {[
            { sem: 'I Year - I Sem', sgpa: 8.75, credits: 24 },
            { sem: 'I Year - II Sem', sgpa: 9.20, credits: 26 },
          ].map((r) => (
            <div key={r.sem} className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div>
                <p className="font-medium text-gray-900">{r.sem}</p>
                <p className="text-xs text-gray-500">{r.credits} Credits Earned · Pass</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-[#8a1c3a]">{r.sgpa}</p>
                <p className="text-xs text-gray-500">SGPA</p>
              </div>
            </div>
          ))}
          <div className="rounded-xl bg-[#12294b] text-white p-5 flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Cumulative CGPA</p>
              <p className="text-xs text-white/60">Rank in section: Top 5%</p>
            </div>
            <p className="text-4xl font-bold">{state.cgpa.toFixed(2)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function MaterialsTab() {
  const { data } = useAppData();
  return (
    <Card className="p-5">
      <SectionTitle icon={<Download className="w-4 h-4" />} title="Assignments & Study Materials" subtitle="Posted by faculty — download notes and track submissions" />
      <div className="grid md:grid-cols-2 gap-4">
        {data.materials.map((m) => {
          const course = COURSES.find((c) => c.code === m.courseCode);
          return (
            <div key={m.id} className="rounded-xl border border-gray-200 p-4 hover:shadow-md hover:border-[#e8c4cf] transition-all">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#8a1c3a]">{m.courseCode} — {course?.name}</p>
                  <p className="font-medium text-gray-900 mt-1 leading-snug">{m.title}</p>
                  <p className="text-xs text-gray-500 mt-1.5">By {m.faculty} · Posted {new Date(m.posted).toDateString().slice(4)}{m.due ? ` · Due ${new Date(m.due).toDateString().slice(4)}` : ''}</p>
                </div>
                <Badge tone={m.status === 'Submitted' ? 'green' : m.status === 'Pending' ? 'amber' : 'blue'}>{m.status}</Badge>
              </div>
              <div className="flex items-center justify-between mt-3">
                <Badge tone="gray">{m.kind}</Badge>
                <button className="inline-flex items-center gap-1.5 rounded-lg border border-[#8a1c3a] text-[#8a1c3a] px-3 py-1.5 text-sm font-medium hover:bg-[#fbf0f3] transition-colors">
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
