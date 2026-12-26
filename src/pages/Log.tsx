import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Handshake, Phone, MessageCircle } from 'lucide-react';
import { useStore } from '../lib/store';
import type { MeetingType } from '../lib/types';
import { todayISO } from '../lib/utils';
import { getScore, getScoreColor } from '../lib/score';
import ScalePicker from '../components/ScalePicker';

const TYPES: { key: MeetingType; label: string; Icon: React.ElementType }[] = [
  { key: 'getroffen',  label: 'Getroffen',  Icon: Handshake },
  { key: 'telefoniert', label: 'Telefoniert', Icon: Phone },
  { key: 'geschrieben', label: 'Geschrieben', Icon: MessageCircle },
];

const STATUS_COLOR: Record<string, string> = {
  green:  'var(--green)',
  yellow: 'var(--yellow)',
  red:    'var(--red)',
};

export default function Log() {
  const navigate = useNavigate();
  const { groups, persons, meetings, addMeeting } = useStore();

  const [filterGroupId, setFilterGroupId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [date, setDate] = useState(todayISO());
  const [type, setType] = useState<MeetingType>('getroffen');
  const [depth, setDepth] = useState(5);
  const [activity, setActivity] = useState('');

  const filtered = filterGroupId
    ? persons.filter((p) => p.groupIds.includes(filterGroupId))
    : persons;

  // Sort overdue first
  const sorted = [...filtered].sort(
    (a, b) => getScore(b, meetings) - getScore(a, meetings)
  );

  function toggle(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handleSave() {
    if (selectedIds.size === 0) return;
    addMeeting({
      date,
      personIds: Array.from(selectedIds),
      type,
      depth,
      activity: activity.trim() || undefined,
    });
    navigate('/');
  }

  return (
    <div
      className="flex flex-col"
      style={{
        height: '100dvh',
        paddingTop: 'max(env(safe-area-inset-top), 52px)',
        paddingBottom: 'calc(var(--nav-height) + max(env(safe-area-inset-bottom), 6px))',
        background: 'var(--bg)',
      }}
    >
      {/* ── Header ── */}
      <div className="px-5 pb-3 flex-shrink-0">
        <h1 className="text-[28px] font-bold" style={{ color: 'var(--fg)' }}>
          Schnell-Log
        </h1>

        {/* Group filter chips */}
        {groups.length > 0 && (
          <div
            className="flex gap-2 mt-3 overflow-x-auto -mx-5 px-5"
            style={{ scrollbarWidth: 'none' }}
          >
            <Chip active={filterGroupId === null} onClick={() => setFilterGroupId(null)}>
              Alle
            </Chip>
            {groups.map((g) => (
              <Chip
                key={g.id}
                active={filterGroupId === g.id}
                color={g.color}
                onClick={() => setFilterGroupId(filterGroupId === g.id ? null : g.id)}
              >
                {g.emoji} {g.name}
              </Chip>
            ))}
          </div>
        )}
      </div>

      {/* ── Person list (scrollable) ── */}
      <div
        className="flex-1 overflow-y-auto px-5"
        style={{ WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
      >
        {sorted.length === 0 ? (
          <p className="py-10 text-center text-[15px]" style={{ color: 'var(--fg-3)' }}>
            Keine Personen vorhanden
          </p>
        ) : (
          sorted.map((p, i) => {
            const selected = selectedIds.has(p.id);
            const score = getScore(p, meetings);
            const colorKey = getScoreColor(score);
            const statusColor = STATUS_COLOR[colorKey];
            const personGroups = groups.filter((g) => p.groupIds.includes(g.id));

            return (
              <button
                key={p.id}
                onClick={() => toggle(p.id)}
                className="w-full flex items-center gap-4 py-3.5 text-left transition-colors active:opacity-70"
                style={{
                  borderBottom: i < sorted.length - 1 ? '1px solid var(--border)' : 'none',
                  background: selected ? 'rgba(255,255,255,0.04)' : 'transparent',
                  borderRadius: selected ? 12 : 0,
                }}
              >
                {/* Status dot */}
                <div
                  className="w-[7px] h-[7px] rounded-full flex-shrink-0"
                  style={{ backgroundColor: statusColor }}
                />

                {/* Name + groups */}
                <div className="flex-1 min-w-0">
                  <p
                    className="text-[16px] font-semibold leading-snug truncate"
                    style={{ color: 'var(--fg)' }}
                  >
                    {p.name}
                  </p>
                  {personGroups.length > 0 && (
                    <p className="text-[13px] mt-0.5 truncate" style={{ color: 'var(--fg-2)' }}>
                      {personGroups.map((g) => `${g.emoji} ${g.name}`).join(' · ')}
                    </p>
                  )}
                </div>

                {/* Checkmark */}
                <div
                  className="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                  style={
                    selected
                      ? { background: 'var(--accent)', borderColor: 'var(--accent)' }
                      : { background: 'transparent', borderColor: 'var(--border-strong)' }
                  }
                >
                  {selected && (
                    <Check size={13} strokeWidth={3} style={{ color: 'var(--bg)' }} />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* ── Bottom form (fixed height, never scrolls away) ── */}
      <div
        className="flex-shrink-0 px-5 pt-4"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        {/* Type selector */}
        <div className="flex gap-2 mb-3">
          {TYPES.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setType(key)}
              className="flex-1 flex flex-col items-center gap-1 py-2.5 rounded-[14px] transition-all active:scale-95"
              style={
                type === key
                  ? { background: 'var(--accent)', color: 'var(--bg)' }
                  : { background: 'var(--surface)', color: 'var(--fg-2)', border: '1px solid var(--border)' }
              }
            >
              <Icon size={17} />
              <span className="text-[11px] font-semibold">{label}</span>
            </button>
          ))}
        </div>

        {/* Depth */}
        <div className="mb-3">
          <p className="text-[12px] font-medium mb-1.5" style={{ color: 'var(--fg-3)' }}>
            Wie intensiv war der Kontakt?
          </p>
          <ScalePicker
            value={depth}
            onChange={setDepth}
            lowLabel="Kurz / oberflächlich"
            highLabel="Tief / intensiv"
          />
        </div>

        {/* Date + Activity */}
        <div className="flex gap-2 mb-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ flex: 1 }}
          />
          <input
            placeholder="Aktivität / Notiz"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            style={{ flex: 1 }}
          />
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          className="btn-primary"
          style={
            selectedIds.size === 0
              ? { opacity: 0.35, pointerEvents: 'none' }
              : {}
          }
        >
          {selectedIds.size === 0
            ? 'Personen auswählen'
            : `${selectedIds.size} ${selectedIds.size === 1 ? 'Person' : 'Personen'} eintragen`}
        </button>
      </div>
    </div>
  );
}

function Chip({
  children,
  active,
  color,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  color?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 text-[13px] font-medium px-3.5 py-1.5 rounded-full transition-all active:scale-95"
      style={
        active
          ? {
              background: color ? `${color}28` : 'var(--accent)',
              color: color ?? 'var(--bg)',
              border: `1px solid ${color ?? 'var(--accent)'}`,
            }
          : {
              background: 'var(--surface-2)',
              color: 'var(--fg-2)',
              border: '1px solid transparent',
            }
      }
    >
      {children}
    </button>
  );
}
