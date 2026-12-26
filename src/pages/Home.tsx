import { useState } from 'react';
import { Users } from 'lucide-react';
import { useStore } from '../lib/store';
import { getScore, getSortScore } from '../lib/score';
import PersonCard from '../components/PersonCard';
import Modal from '../components/Modal';
import PersonForm from '../components/PersonForm';

export default function Home() {
  const { groups, persons, meetings, addPerson } = useStore();
  const [filterGroupId, setFilterGroupId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const filtered = filterGroupId
    ? persons.filter((p) => p.groupIds.includes(filterGroupId))
    : persons;

  const sorted = [...filtered].sort(
    (a, b) => getSortScore(b, meetings) - getSortScore(a, meetings)
  );

  const overdueCount = persons.filter(
    (p) => getScore(p, meetings) > 1.2
  ).length;

  return (
    <div
      className="mb-nav"
      style={{ paddingTop: 'max(env(safe-area-inset-top), 52px)' }}
    >
      {/* Header */}
      <div className="px-5 pb-4">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h1
              className="text-[28px] font-bold leading-tight"
              style={{ color: 'var(--fg)' }}
            >
              Freunde
            </h1>
            {overdueCount > 0 && (
              <p className="text-[13px] mt-0.5" style={{ color: 'var(--fg-2)' }}>
                {overdueCount}{' '}
                {overdueCount === 1 ? 'Person braucht' : 'Personen brauchen'} Aufmerksamkeit
              </p>
            )}
          </div>

          {/* Add person button */}
          <button
            onClick={() => setShowAdd(true)}
            className="text-[15px] font-semibold mt-1 transition-opacity active:opacity-60"
            style={{ color: 'var(--accent)' }}
          >
            Neu
          </button>
        </div>

        {/* Group filter chips */}
        {groups.length > 0 && (
          <div className="flex gap-2 mt-4 overflow-x-auto pb-0.5 -mx-5 px-5"
               style={{ scrollbarWidth: 'none' }}>
            <GroupChip
              label="Alle"
              active={filterGroupId === null}
              onClick={() => setFilterGroupId(null)}
            />
            {groups.map((g) => (
              <GroupChip
                key={g.id}
                label={`${g.emoji} ${g.name}`}
                active={filterGroupId === g.id}
                onClick={() => setFilterGroupId(filterGroupId === g.id ? null : g.id)}
                color={g.color}
              />
            ))}
          </div>
        )}
      </div>

      {/* Person list */}
      <div className="px-4 flex flex-col gap-2">
        {sorted.length === 0 ? (
          <EmptyState onAdd={() => setShowAdd(true)} />
        ) : (
          sorted.map((person) => (
            <PersonCard
              key={person.id}
              person={person}
              meetings={meetings}
              groups={groups}
            />
          ))
        )}
      </div>

      {showAdd && (
        <Modal title="Neue Person" onClose={() => setShowAdd(false)}>
          <PersonForm
            groups={groups}
            onSave={(data) => { addPerson(data); setShowAdd(false); }}
            onCancel={() => setShowAdd(false)}
          />
        </Modal>
      )}
    </div>
  );
}

function GroupChip({
  label,
  active,
  onClick,
  color,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  color?: string;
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
      {label}
    </button>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div
        className="w-20 h-20 rounded-[24px] flex items-center justify-center mb-5"
        style={{ background: 'var(--surface)' }}
      >
        <Users size={36} style={{ color: 'var(--fg-3)' }} />
      </div>
      <p className="text-[20px] font-semibold mb-1" style={{ color: 'var(--fg)' }}>
        Noch keine Freunde
      </p>
      <p className="text-[15px] mb-6" style={{ color: 'var(--fg-2)' }}>
        Leg jetzt deine erste Person an.
      </p>
      <button onClick={onAdd} className="btn-primary" style={{ maxWidth: 200 }}>
        Person hinzufuegen
      </button>
    </div>
  );
}
