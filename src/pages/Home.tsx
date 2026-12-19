import { useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { useStore } from '../lib/store';
import { getScore } from '../lib/score';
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
    (a, b) => getScore(b, meetings) - getScore(a, meetings)
  );

  return (
    <div className="pb-nav">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Freunde</h1>
          <button
            onClick={() => setShowAdd(true)}
            className="p-2 bg-indigo-600 text-white rounded-full shadow-sm active:scale-95 transition-transform"
          >
            <Plus size={20} />
          </button>
        </div>

        {/* Group filter */}
        {groups.length > 0 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setFilterGroupId(null)}
              className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium border transition-colors ${
                filterGroupId === null
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'text-gray-600 border-gray-300 bg-white'
              }`}
            >
              Alle
            </button>
            {groups.map((g) => (
              <button
                key={g.id}
                onClick={() => setFilterGroupId(filterGroupId === g.id ? null : g.id)}
                className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium border transition-colors ${
                  filterGroupId === g.id ? 'text-white border-transparent' : 'text-gray-600 border-gray-300 bg-white'
                }`}
                style={filterGroupId === g.id ? { backgroundColor: g.color } : {}}
              >
                {g.emoji} {g.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Person list */}
      <div className="px-4 py-3 flex flex-col gap-2">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Users size={48} className="text-gray-200 mb-3" />
            <p className="text-gray-500 font-medium">Noch keine Personen</p>
            <p className="text-gray-400 text-sm mt-1">
              Tippe auf + um jemanden hinzuzufuegen
            </p>
          </div>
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
        <Modal title="Person hinzufuegen" onClose={() => setShowAdd(false)}>
          <PersonForm
            groups={groups}
            onSave={(data) => {
              addPerson(data);
              setShowAdd(false);
            }}
            onCancel={() => setShowAdd(false)}
          />
        </Modal>
      )}
    </div>
  );
}
