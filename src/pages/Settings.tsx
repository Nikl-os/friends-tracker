import { useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Download, Upload, Users } from 'lucide-react';
import { useStore } from '../lib/store';
import { exportData, parseMassImport } from '../lib/utils';
import type { AppData, Group } from '../lib/types';
import { GROUP_COLOR_PRESETS } from '../lib/types';
import Modal from '../components/Modal';

// ---- Group form ----
interface GroupFormProps {
  initial?: Group;
  onSave: (data: Omit<Group, 'id'>) => void;
  onCancel: () => void;
}

function GroupForm({ initial, onSave, onCancel }: GroupFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [emoji, setEmoji] = useState(initial?.emoji ?? '');
  const [color, setColor] = useState(initial?.color ?? GROUP_COLOR_PRESETS[0]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), emoji: emoji.trim() || '👥', color });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
        <input
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="z.B. Arbeit"
          autoFocus
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Emoji</label>
        <input
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          placeholder="💼"
          maxLength={2}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Farbe</label>
        <div className="flex gap-2 flex-wrap">
          {GROUP_COLOR_PRESETS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full border-2 transition-transform ${
                color === c ? 'scale-110 border-gray-800' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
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
          type="submit"
          disabled={!name.trim()}
          className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium disabled:opacity-40"
        >
          Speichern
        </button>
      </div>
    </form>
  );
}

// ---- Main Settings ----
export default function Settings() {
  const { groups, persons, meetings, addGroup, updateGroup, deleteGroup, addPerson, importData } =
    useStore();

  const [showAddGroup, setShowAddGroup] = useState(false);
  const [editGroup, setEditGroup] = useState<Group | null>(null);
  const [showMassImport, setShowMassImport] = useState(false);
  const [massText, setMassText] = useState('');
  const [massGroupId, setMassGroupId] = useState<string>('');
  const [importError, setImportError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    exportData({ groups, persons, meetings });
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string) as AppData;
        if (!Array.isArray(data.groups) || !Array.isArray(data.persons) || !Array.isArray(data.meetings)) {
          throw new Error('Ungueltige Datei');
        }
        importData(data);
        setImportError('');
      } catch {
        setImportError('Datei konnte nicht gelesen werden.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleMassImport() {
    const newPersons = parseMassImport(massText, massGroupId ? [massGroupId] : []);
    newPersons.forEach((p) => addPerson(p));
    setMassText('');
    setShowMassImport(false);
  }

  return (
    <div className="pb-nav">
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <h1 className="text-xl font-bold text-gray-900">Einstellungen</h1>
      </div>

      <div className="px-4 py-4 flex flex-col gap-4">

        {/* Groups section */}
        <section className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Gruppen</h2>
            <button
              onClick={() => setShowAddGroup(true)}
              className="flex items-center gap-1 text-sm text-indigo-600 font-medium"
            >
              <Plus size={16} /> Neu
            </button>
          </div>
          {groups.length === 0 ? (
            <p className="text-gray-400 text-sm px-4 py-4">Noch keine Gruppen</p>
          ) : (
            groups.map((g) => (
              <div
                key={g.id}
                className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 last:border-0"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-base flex-shrink-0"
                  style={{ backgroundColor: g.color + '22' }}
                >
                  {g.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{g.name}</p>
                  <p className="text-xs text-gray-400">
                    {persons.filter((p) => p.groupIds.includes(g.id)).length} Personen
                  </p>
                </div>
                <button
                  onClick={() => setEditGroup(g)}
                  className="p-1.5 text-gray-400 hover:text-gray-600"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => deleteGroup(g.id)}
                  className="p-1.5 text-gray-300 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </section>

        {/* Import person section */}
        <section className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Personen importieren</h2>
          </div>
          <button
            onClick={() => setShowMassImport(true)}
            className="flex items-center gap-3 px-4 py-3 w-full text-left hover:bg-gray-50"
          >
            <Users size={18} className="text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">Massenimport</p>
              <p className="text-xs text-gray-400">Namen per Textliste einfuegen</p>
            </div>
          </button>
        </section>

        {/* Data section */}
        <section className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Daten</h2>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-3 px-4 py-3 w-full text-left hover:bg-gray-50 border-b border-gray-50"
          >
            <Download size={18} className="text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">JSON exportieren</p>
              <p className="text-xs text-gray-400">
                {persons.length} Personen, {meetings.length} Eintraege
              </p>
            </div>
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-3 px-4 py-3 w-full text-left hover:bg-gray-50"
          >
            <Upload size={18} className="text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">JSON importieren</p>
              <p className="text-xs text-gray-400">Bestehende Daten werden ersetzt</p>
            </div>
          </button>
          {importError && (
            <p className="text-red-500 text-xs px-4 pb-3">{importError}</p>
          )}
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
        </section>

      </div>

      {/* Add group modal */}
      {showAddGroup && (
        <Modal title="Gruppe erstellen" onClose={() => setShowAddGroup(false)}>
          <GroupForm
            onSave={(data) => {
              addGroup(data);
              setShowAddGroup(false);
            }}
            onCancel={() => setShowAddGroup(false)}
          />
        </Modal>
      )}

      {/* Edit group modal */}
      {editGroup && (
        <Modal title="Gruppe bearbeiten" onClose={() => setEditGroup(null)}>
          <GroupForm
            initial={editGroup}
            onSave={(data) => {
              updateGroup(editGroup.id, data);
              setEditGroup(null);
            }}
            onCancel={() => setEditGroup(null)}
          />
        </Modal>
      )}

      {/* Mass import modal */}
      {showMassImport && (
        <Modal title="Personen importieren" onClose={() => setShowMassImport(false)}>
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Namen (eine Person pro Zeile)
              </label>
              <p className="text-xs text-gray-400 mb-2">
                Optional Rhythmus angeben: "Name; 14" (Standard: 30 Tage)
              </p>
              <textarea
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none font-mono"
                rows={6}
                value={massText}
                onChange={(e) => setMassText(e.target.value)}
                placeholder={'Max Mustermann\nAnna Mueller; 14\nPeter Schmidt'}
              />
            </div>
            {groups.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gruppe (optional)
                </label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={massGroupId}
                  onChange={(e) => setMassGroupId(e.target.value)}
                >
                  <option value="">Keine Gruppe</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.emoji} {g.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowMassImport(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium text-gray-700"
              >
                Abbrechen
              </button>
              <button
                onClick={handleMassImport}
                disabled={!massText.trim()}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium disabled:opacity-40"
              >
                Importieren
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
