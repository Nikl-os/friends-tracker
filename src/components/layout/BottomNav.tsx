import { NavLink } from 'react-router-dom';
import { Home, BarChart2, Plus, Settings } from 'lucide-react';

function Tab({
  path,
  icon: Icon,
  label,
  end,
}: {
  path: string;
  icon: React.ElementType;
  label: string;
  end?: boolean;
}) {
  return (
    <NavLink
      to={path}
      end={end}
      className="flex-1 flex flex-col items-center justify-end gap-0.5 pb-2 pt-3 text-[10px] font-medium transition-colors"
      style={({ isActive }) => ({ color: isActive ? 'var(--fg)' : 'var(--fg-3)' })}
    >
      {({ isActive }) => (
        <>
          <Icon size={23} strokeWidth={isActive ? 2.2 : 1.6} />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}

export default function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-end backdrop-blur-nav"
      style={{
        background: 'var(--nav-bg)',
        borderTop: '1px solid var(--border)',
        paddingBottom: 'max(env(safe-area-inset-bottom), 6px)',
        height: 'calc(var(--nav-height) + max(env(safe-area-inset-bottom), 6px))',
      }}
    >
      <Tab path="/" icon={Home} label="Home" end />

      {/* Center FAB – positioned between Home and Balance */}
      <div className="flex-1 flex justify-center items-end pb-1">
        <NavLink to="/log" className="flex flex-col items-center gap-1">
          <div
            className="w-[52px] h-[52px] rounded-full flex items-center justify-center -translate-y-2 transition-transform active:scale-90"
            style={{ background: 'var(--accent)' }}
          >
            <Plus size={26} strokeWidth={2.4} style={{ color: 'var(--bg)' }} />
          </div>
          <span className="text-[10px] font-medium -translate-y-1" style={{ color: 'var(--fg-3)' }}>
            Log
          </span>
        </NavLink>
      </div>

      <Tab path="/balance" icon={BarChart2} label="Balance" />
      <Tab path="/settings" icon={Settings} label="Settings" />
    </nav>
  );
}
