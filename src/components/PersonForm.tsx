import { useState } from 'react';
import type { Person, Group } from '../lib/types';
import { GROUP_COLOR_PRESETS } from '../lib/types';
import ScalePicker from './ScalePicker';

interface PersonFormProps {
  initial?: Partial<Person>;
  groups: Group[];
  onSave: (data: Omit<Person, 'id'>) => void;
  onCancel: () => void;
}

export default function PersonForm({ initial, groups, onSave }: PersonFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [groupIds, setGroupIds] = useState<string[]>(initial?.groupIds ?? []);
  const [rhythmDays, setRhythmDays] = useState(String(initial?.rhythmDays ?? 30));
  const [birthday, setBirthday] = useState(initial?.birthday ?? '');
  const [closeness, setCloseness] = useState(initial?.closeness ?? 5);
  const [nameError, setNameError] = useState(false);

  function toggleGroup(id: string) {
    setGroupIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleSave() {
    if (!name.trim()) { setNameError(true); return; }
    const days = parseInt(rhythmDays, 10);
    onSave({
      name: name.trim(),
      note: note.trim(),
      groupIds,
      rhythmDays: isNaN(days) || days < 1 ? 30 : days,
      birthday: birthday.trim() || undefined,
      closeness,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Name */}
      <div>
        <label className="label">Name *</label>
        <input
          value={name}
          onChange={(e) => { setName(e.target.value); setNameError(false); }}
          placeholder="Max Mustermann"
          autoFocus
          style={nameError ? { borderColor: 'var(--red)' } : {}}
        />
        {nameError && (
          <p className="text-[12px] mt-1.5" style={{ color: 'var(--red)' }}>
            Bitte einen Namen eingeben
          </p>
        )}
      </div>

      {/* Rhythm */}
      <div>
        <label className="label">Kontakt-Rhythmus (Tage)</label>
        <input
          type="number"
          min="1"
          value={rhythmDays}
          onChange={(e) => setRhythmDays(e.target.value)}
        />
      </div>

      {/* Groups */}
      {groups.length > 0 && (
        <div>
          <label className="label">Gruppen</label>
          <div className="flex flex-wrap gap-2">
            {groups.map((g) => {
              const active = groupIds.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => toggleGroup(g.id)}
                  className="text-[14px] px-3.5 py-1.5 rounded-full font-medium transition-all active:scale-95"
                  style={
                    active
                      ? { background: g.color, color: '#fff', border: '1px solid transparent' }
                      : { background: 'var(--surface-2)', color: 'var(--fg-2)', border: '1px solid var(--border)' }
                  }
                >
                  {g.emoji} {g.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Closeness */}
      <div>
        <label className="label">Wie eng seid ihr? (Nähe)</label>
        <ScalePicker
          value={closeness}
          onChange={setCloseness}
          lowLabel="Sporadisch bekannt"
          highLabel="Sehr enger Freund"
        />
      </div>

      {/* Birthday */}
      <div>
        <label className="label">Geburtstag (optional)</label>
        <input
          value={birthday}
          onChange={(e) => setBirthday(e.target.value)}
          placeholder="MM-TT  (z.B. 03-15)"
          maxLength={5}
        />
      </div>

      {/* Note */}
      <div>
        <label className="label">Notiz</label>
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional..." />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button type="button" onClick={handleSave} className="btn-primary flex-1">
          Speichern
        </button>
      </div>
    </div>
  );
}

export { GROUP_COLOR_PRESETS };
