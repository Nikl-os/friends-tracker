import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Cake } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { useStore } from '../lib/store';
import {
  getScore,
  getScoreColor,
  SCORE_BG,
  SCORE_TEXT,
  getDaysSince,
  getLastMeeting,
  formatDaysAgo,
  isBirthdayToday,
} from '../lib/score';
import { MEETING_TYPE_LABELS } from '../lib/types';
import GroupChip from '../components/GroupChip';
import Modal from '../components/Modal';
import PersonForm from '../components/PersonForm';

export default function PersonDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { groups, persons, meetings, updatePerson, deletePerson, deleteMeeting } = useStore();

  const [showEdit, setShowEdit] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const person = persons.find((p) => p.id === id);
  if (!person) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-gray-400">Person nicht gefunden</p>
        <button onClick={() => navigate('/')} className="mt-3 text-indigo-600 text-sm">
          Zurueck zur Startseite
        </button>
      </div>
    );
  }

  const score = getScore(person, meetings);
  const color = getScoreColor(score);
  const lastMeeting = getLastMeeting(person, meetings);
  const days = getDaysSince(lastMeeting);
  const birthday = isBirthdayToday(person.birthday);
  const personGroups = groups.filter((g) => person.groupIds.includes(g.id));

  const personMeetings = meetings
    .filter((m) => m.personIds.includes(person.id))
    .sort((a, b) => b.date.localeCompare(a.date));

  function handleDelete() {
    deletePerson(person.id);
    navigate('/');
  }

  return (
    <div className="pb-nav">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="p-1.5 -ml-1.5 text-gray-500">
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-xl font-bold text-gray-900 flex-1 truncate">{person.name}</h1>
          <button onClick={() => setShowEdit(true)} className="p-1.5 text-gray-500">
            <Pencil size={18} />
          </button>
          <button onClick={() => setConfirmDelete(true)} className="p-1.5 text-red-400">
            <Trash2 size={18} />
          </button>
        </div>

        {/* Score summary */}
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full flex-shrink-0 ${SCORE_BG[color]}`} />
          <span className={`text-sm font-medium ${SCORE_TEXT[color]}`}>
            {formatDaysAgo(days)}
          </span>
          <span className="text-sm text-gray-400">
            Ziel: alle {person.rhythmDays} Tage
          </span>
          {birthday && <Cake size={16} className="text-pink-500" />}
        </div>

        {/* Groups */}
        {personGroups.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {personGroups.map((g) => (
              <GroupChip key={g.id} group={g} />
            ))}
          </div>
        )}

        {/* Info rows */}
        {(person.birthday || person.note) && (
          <div className="mt-3 flex flex-col gap-1">
            {person.birthday && (
              <p className="text-sm text-gray-500">
                Geburtstag: {person.birthday}
              </p>
            )}
            {person.note && (
              <p className="text-sm text-gray-500 italic">{person.note}</p>
            )}
          </div>
        )}
      </div>

      {/* Meeting history */}
      <div className="px-4 py-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Verlauf ({personMeetings.length})
        </h2>

        {personMeetings.length === 0 ? (
          <p className="text-gray-400 text-sm py-6 text-center">Noch kein Kontakt eingetragen</p>
        ) : (
          <div className="flex flex-col gap-2">
            {personMeetings.map((m) => {
              const others = m.personIds
                .filter((pid) => pid !== person.id)
                .map((pid) => persons.find((x) => x.id === pid)?.name)
                .filter(Boolean);

              return (
                <div
                  key={m.id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-900">
                        {format(parseISO(m.date), 'dd. MMM yyyy', { locale: de })}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {MEETING_TYPE_LABELS[m.type]}
                      </span>
                    </div>
                    {m.activity && (
                      <p className="text-sm text-gray-500 mt-0.5">{m.activity}</p>
                    )}
                    {others.length > 0 && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        auch: {others.join(', ')}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteMeeting(m.id)}
                    className="text-gray-300 hover:text-red-400 flex-shrink-0 mt-0.5"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit modal */}
      {showEdit && (
        <Modal title="Person bearbeiten" onClose={() => setShowEdit(false)}>
          <PersonForm
            initial={person}
            groups={groups}
            onSave={(data) => {
              updatePerson(person.id, data);
              setShowEdit(false);
            }}
            onCancel={() => setShowEdit(false)}
          />
        </Modal>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <Modal title="Person loeschen?" onClose={() => setConfirmDelete(false)}>
          <p className="text-sm text-gray-600 mb-4">
            {person.name} und alle zugehoerigen Eintraege werden geloescht. Dieser Schritt
            kann nicht rueckgaengig gemacht werden.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setConfirmDelete(false)}
              className="flex-1 py-2.5 rounded-xl border border-gray-300 text-sm font-medium text-gray-700"
            >
              Abbrechen
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium"
            >
              Loeschen
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
