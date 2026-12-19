import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Handshake, Phone, MessageCircle } from 'lucide-react';
import { useStore } from '../lib/store';
import type { MeetingType } from '../lib/types';
import { MEETING_TYPE_LABELS } from '../lib/types';
import { todayISO } from '../lib/utils';

const MEETING_ICONS = {
  getroffen: Handshake,
  telefoniert: Phone,
  geschrieben: MessageCircle,
} as const;

export default function Log() {
  const navigate = useNavigate();
  const { groups, persons, addMeeting } = useStore();

  const [filterGroupId, setFilterGroupId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [date, setDate] = useState(todayISO());
  const [type, setType] = useState<MeetingType>('getroffen');
  const [activity, setActivity] = useState('');

  const filtered = filterGroupId
    ? persons.filter((p) => p.groupIds.includes(filterGroupId))
    : persons;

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
      activity: activity.trim() || undefined,
    });
    navigate('/');
  }

  return (
    <div className="pb-nav flex flex-col h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-3 flex-shrink-0">
        <h1 className="text-xl font-bold text-gray-900">Schnell-Log</h1>

        {/* Group filter */}
        {groups.length > 0 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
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
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {filtered.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">Keine Personen vorhanden</p>
        ) : (
          filtered.map((p) => {
            const selected = selectedIds.has(p.id);
            return (
              <button
                key={p.id}
                onClick={() => toggle(p.id)}
                className={`w-full flex items-center gap-3 py-3 border-b border-gray-100 last:border-0 text-left transition-colors ${
                  selected ? 'bg-indigo-50' : ''
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    selected ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'
                  }`}
                >
                  {selected && <Check size={14} strokeWidth={3} className="text-white" />}
                </div>
                <span className={`font-medium ${selected ? 'text-indigo-700' : 'text-gray-900'}`}>
                  {p.name}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Bottom form */}
      <div
        className="bg-white border-t border-gray-200 px-4 pt-4 pb-4 flex-shrink-0"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1rem)' }}
      >
        {/* Type selector */}
        <div className="flex gap-2 mb-3">
          {(Object.keys(MEETING_TYPE_LABELS) as MeetingType[]).map((t) => {
            const Icon = MEETING_ICONS[t];
            return (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border text-sm font-medium transition-colors ${
                  type === t
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'text-gray-600 border-gray-300 bg-white'
                }`}
              >
                <Icon size={15} />
                {MEETING_TYPE_LABELS[t]}
              </button>
            );
          })}
        </div>

        {/* Date + Activity row */}
        <div className="flex gap-2 mb-3">
          <input
            type="date"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <input
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Aktivitaet / Notiz"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
          />
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={selectedIds.size === 0}
          className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm disabled:opacity-40 active:scale-[0.98] transition-transform"
        >
          {selectedIds.size === 0
            ? 'Personen auswaehlen'
            : `${selectedIds.size} ${selectedIds.size === 1 ? 'Person' : 'Personen'} eintragen`}
        </button>
      </div>
    </div>
  );
}
