import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ icon, title, subtitle }: { icon?: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      {icon && <div className="w-9 h-9 rounded-lg bg-[#4a0d1f] text-white flex items-center justify-center">{icon}</div>}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 leading-tight">{title}</h3>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
    </div>
  );
}

export function Badge({ tone, children }: { tone: 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'maroon'; children: ReactNode }) {
  const tones: Record<string, string> = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    gray: 'bg-gray-100 text-gray-600 border-gray-200',
    maroon: 'bg-[#fbf0f3] text-[#8a1c3a] border-[#e8c4cf]',
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${tones[tone]}`}>{children}</span>;
}

export function AttnBadge({ pct }: { pct: number }) {
  if (pct >= 75) return <Badge tone="green">Eligible</Badge>;
  if (pct >= 65) return <Badge tone="amber">Condonation</Badge>;
  return <Badge tone="red">Shortage</Badge>;
}

export function Bar({ pct, tone = 'maroon' }: { pct: number; tone?: 'maroon' | 'navy' }) {
  const color = tone === 'maroon'
    ? pct >= 75 ? 'bg-emerald-500' : pct >= 65 ? 'bg-amber-500' : 'bg-red-500'
    : 'bg-[#12294b]';
  return (
    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

export function StatCard({ label, value, sub, icon }: { label: string; value: ReactNode; sub?: string; icon: ReactNode }) {
  return (
    <Card className="p-4 flex items-start gap-3 hover:shadow-md transition-shadow">
      <div className="w-10 h-10 rounded-lg bg-[#12294b] text-white flex items-center justify-center shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
        <p className="text-xl font-bold text-gray-900 leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
    </Card>
  );
}
