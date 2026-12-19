import { useState } from 'react';
import type { Person, Group } from '../lib/types';
import { GROUP_COLOR_PRESETS } from '../lib/types';

interface PersonFormProps {
  initial?: Partial<Person>;
  groups: Group[];
  onSave: (data: Omit<Person, 'id'>) => void;
  onCancel: () => void;
}

export default function PersonForm({ initial, groups, onSave, onCancel }: PersonFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [groupIds, setGroupIds] = useState<string[]>(initial?.groupIds ?? []);
  const [rhythmDays, setRhythmDays] = useState(String(initial?.rhythmDays ?? 30));
  const [birthday, setBirthday] = useState(initial?.birthday ?? '');

  function toggleGroup(id: string) {
    setGroupIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const [nameError, setNameError] = useState(false);

  function handleSave() {
    if (!name.trim()) {
      setNameError(true);
      return;
    }
    const days = parseInt(rhythmDays, 10);
    onSave({
      name: name.trim(),
      note: note.trim(),
      groupIds,
      rhythmDays: isNaN(days) || days < 1 ? 30 : days,
      birthday: birthday.trim() || undefined,
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
        <input
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${nameError ? 'border-red-400' : 'border-gray-300'}`}
          value={name}
          onChange={(e) => { setName(e.target.value); setNameError(false); }}
          placeholder="Max Mustermann"
          autoFocus
        />
        {nameError && <p className="text-red-500 text-xs mt-1">Name ist erforderlich</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Rhythmus (Tage)
        </label>
        <input
          type="number"
          min="1"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={rhythmDays}
          onChange={(e) => setRhythmDays(e.target.value)}
        />
      </div>

      {groups.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Gruppen</label>
          <div className="flex flex-wrap gap-2">
            {groups.map((g) => {
              const active = groupIds.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => toggleGroup(g.id)}
                  className={`text-sm px-3 py-1 rounded-full border font-medium transition-colors ${
                    active ? 'text-white border-transparent' : 'text-gray-600 border-gray-300'
                  }`}
                  style={active ? { backgroundColor: g.color, borderColor: g.color } : {}}
                >
                  {g.emoji} {g.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Geburtstag (optional)
        </label>
        <input
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={birthday}
          onChange={(e) => setBirthday(e.target.value)}
          placeholder="MM-TT (z.B. 03-15)"
          maxLength={5}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notiz</label>
        <textarea
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional..."
        />
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium text-gray-700"
        >
          Abbrechen
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium active:scale-95 transition-transform"
        >
          Speichern
        </button>
      </div>
    </div>
  );
}

export { GROUP_COLOR_PRESETS };
