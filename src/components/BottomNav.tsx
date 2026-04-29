import { Home, ListOrdered, Mic, PieChart, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type Tab = 'home' | 'transactions' | 'insights' | 'profile';

interface Props {
  active: Tab;
  onChange: (t: Tab) => void;
  onMicTap: () => void;
}

interface TabBtn {
  id: Tab;
  label: string;
  icon: LucideIcon;
}

const LEFT: TabBtn[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'transactions', label: 'List', icon: ListOrdered },
];
const RIGHT: TabBtn[] = [
  { id: 'insights', label: 'Insights', icon: PieChart },
  { id: 'profile', label: 'Profile', icon: User },
];

function NavButton({ tab, active, onChange }: { tab: TabBtn; active: Tab; onChange: (t: Tab) => void }) {
  const Icon = tab.icon;
  const isActive = active === tab.id;
  return (
    <button
      onClick={() => onChange(tab.id)}
      className={[
        'flex-1 flex flex-col items-center justify-center gap-0.5 py-2 transition',
        isActive ? 'text-brand-700' : 'text-ink-400',
      ].join(' ')}
    >
      <Icon size={22} strokeWidth={isActive ? 2.4 : 2} />
      <span className={`text-[11px] ${isActive ? 'font-semibold' : 'font-medium'}`}>{tab.label}</span>
    </button>
  );
}

export default function BottomNav({ active, onChange, onMicTap }: Props) {
  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 safe-bottom"
      aria-label="Primary"
    >
      <div className="relative bg-white border-t border-ink-100 shadow-[0_-2px_12px_rgba(15,23,42,0.06)]">
        <div className="flex items-stretch h-16">
          {LEFT.map((t) => (
            <NavButton key={t.id} tab={t} active={active} onChange={onChange} />
          ))}
          {/* spacer for FAB */}
          <div className="w-16 shrink-0" aria-hidden />
          {RIGHT.map((t) => (
            <NavButton key={t.id} tab={t} active={active} onChange={onChange} />
          ))}
        </div>

        <button
          onClick={onMicTap}
          aria-label="Add expense by voice"
          className="absolute left-1/2 -translate-x-1/2 -top-7 w-16 h-16 rounded-full bg-brand-700 text-white shadow-fab flex items-center justify-center active:scale-95 transition"
        >
          <Mic size={28} />
        </button>
      </div>
    </nav>
  );
}
